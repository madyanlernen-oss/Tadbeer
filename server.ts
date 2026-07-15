import express from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(process.cwd(), "server-data.json");

app.use(express.json());

// Initialize Database
function readDB(): {
  users: any[];
  tasks: any[];
  settings: Record<string, any>;
  sessions: Record<string, string>;
} {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initialData = { users: [], tasks: [], settings: {}, sessions: {} };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), "utf-8");
      return initialData;
    }
    const content = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error("Error reading database:", error);
    return { users: [], tasks: [], settings: {}, sessions: {} };
  }
}

function writeDB(data: any) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing database:", error);
  }
}

// Password Hashing
function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
}

// Auth Middleware / Helper
function getUserByToken(req: express.Request): string | null {
  const token = req.headers["authorization"] || req.headers["x-user-session"];
  if (!token || typeof token !== "string") return null;
  const db = readDB();
  return db.sessions[token] || null;
}

// ------------------- API ROUTES -------------------

// 1. Register User
app.post("/api/register", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error_ar: "البريد الإلكتروني وكلمة المرور مطلوبان", error_en: "Email and password are required" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  // Basic email pattern validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    return res.status(400).json({ error_ar: "صيغة البريد الإلكتروني غير صحيحة", error_en: "Invalid email format" });
  }

  const db = readDB();
  const exists = db.users.some((u) => u.username === normalizedEmail);
  if (exists) {
    return res.status(400).json({ error_ar: "البريد الإلكتروني مسجل مسبقاً", error_en: "Email is already registered" });
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const passwordHash = hashPassword(password, salt);

  const newUser = {
    username: normalizedEmail,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);

  // Auto-login after registration
  const sessionToken = crypto.randomBytes(24).toString("hex");
  db.sessions[sessionToken] = normalizedEmail;

  // Set default settings
  db.settings[normalizedEmail] = {
    language: "ar",
    isDarkMode: false,
  };

  writeDB(db);

  res.json({
    success: true,
    token: sessionToken,
    username: normalizedEmail,
  });
});

// 2. Login User
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error_ar: "البريد الإلكتروني وكلمة المرور مطلوبان", error_en: "Email and password are required" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = readDB();
  const user = db.users.find((u) => u.username === normalizedEmail);

  if (!user) {
    return res.status(400).json({ error_ar: "البريد الإلكتروني أو كلمة المرور غير صحيحة", error_en: "Invalid email or password" });
  }

  const calculatedHash = hashPassword(password, user.salt);
  if (calculatedHash !== user.passwordHash) {
    return res.status(400).json({ error_ar: "البريد الإلكتروني أو كلمة المرور غير صحيحة", error_en: "Invalid email or password" });
  }

  const sessionToken = crypto.randomBytes(24).toString("hex");
  db.sessions[sessionToken] = normalizedEmail;

  // Initialize settings if missing
  if (!db.settings[normalizedEmail]) {
    db.settings[normalizedEmail] = {
      language: "ar",
      isDarkMode: false,
    };
  }

  writeDB(db);

  res.json({
    success: true,
    token: sessionToken,
    username: normalizedEmail,
    settings: db.settings[normalizedEmail],
  });
});

// 3. Logout User
app.post("/api/logout", (req, res) => {
  const token = req.headers["authorization"] || req.headers["x-user-session"];
  if (token && typeof token === "string") {
    const db = readDB();
    delete db.sessions[token];
    writeDB(db);
  }
  res.json({ success: true });
});

// 4. Get User Settings
app.get("/api/settings", (req, res) => {
  const username = getUserByToken(req);
  if (!username) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const db = readDB();
  const settings = db.settings[username] || { language: "ar", isDarkMode: false };
  res.json(settings);
});

// 5. Update User Settings
app.post("/api/settings", (req, res) => {
  const username = getUserByToken(req);
  if (!username) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const { language, isDarkMode } = req.body;
  const db = readDB();
  db.settings[username] = {
    language: language || "ar",
    isDarkMode: typeof isDarkMode === "boolean" ? isDarkMode : false,
  };
  writeDB(db);
  res.json({ success: true, settings: db.settings[username] });
});

// 6. Get Tasks
app.get("/api/tasks", (req, res) => {
  const username = getUserByToken(req);
  if (!username) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const db = readDB();
  const userTasks = db.tasks.filter((t) => t.username === username);
  res.json(userTasks);
});

// 7. Save / Update Task
app.post("/api/tasks", (req, res) => {
  const username = getUserByToken(req);
  if (!username) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { id, name, hour, duration, priority, recurrence, notes, isCompleted } = req.body;

  if (!name || name.trim() === "") {
    return res.status(400).json({ error_ar: "اسم المهمة مطلوب", error_en: "Task name is required" });
  }

  const db = readDB();
  const taskIndex = db.tasks.findIndex((t) => t.id === id && t.username === username);

  const taskData = {
    id: id || crypto.randomUUID(),
    username,
    name: name.trim(),
    hour: typeof hour === "number" ? Math.max(0, Math.min(23, hour)) : 12,
    duration: typeof duration === "number" ? Math.max(1, duration) : 1,
    priority: priority || "important-urgent",
    recurrence: recurrence || "none",
    notes: notes || "",
    isCompleted: typeof isCompleted === "boolean" ? isCompleted : false,
    updatedAt: new Date().toISOString(),
  };

  if (taskIndex > -1) {
    // Update existing task
    db.tasks[taskIndex] = {
      ...db.tasks[taskIndex],
      ...taskData,
    };
  } else {
    // Create new task
    (taskData as any).createdAt = new Date().toISOString();
    db.tasks.push(taskData);
  }

  writeDB(db);
  res.json({ success: true, task: taskData });
});

// 8. Delete Task
app.delete("/api/tasks/:id", (req, res) => {
  const username = getUserByToken(req);
  if (!username) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const { id } = req.params;
  const db = readDB();
  const initialLength = db.tasks.length;
  db.tasks = db.tasks.filter((t) => !(t.id === id && t.username === username));

  if (db.tasks.length === initialLength) {
    return res.status(404).json({ error_ar: "المهمة غير موجودة", error_en: "Task not found" });
  }

  writeDB(db);
  res.json({ success: true });
});


// ------------------- VITE SERVER OR STATIC SERVING -------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
