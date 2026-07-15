import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { AuthView } from "./components/AuthView";
import { TimelineView } from "./components/TimelineView";
import { MatrixView } from "./components/MatrixView";
import { ListView } from "./components/ListView";
import { StatsView } from "./components/StatsView";
import { TaskModal } from "./components/TaskModal";
import { Priority, Task, UserSession, UserSettings, ViewMode, translations } from "./types";
import { fetchFirebaseTasks, fetchFirebaseSettings, saveFirebaseSettings, saveFirebaseTask, deleteFirebaseTask } from "./db";
import { logoutUser } from "./firebase";
import { Plus, ListTodo, CalendarClock, LayoutGrid, Loader2, Sparkles, AlertCircle, TrendingUp, Clock } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Session & Settings State
  const [session, setSession] = useState<UserSession | null>(() => {
    const stored = localStorage.getItem("timematrix_session");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [settings, setSettings] = useState<UserSettings>(() => {
    const stored = localStorage.getItem("timematrix_settings");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return { language: "ar", isDarkMode: false };
      }
    }
    return { language: "ar", isDarkMode: false };
  });

  // Business States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("timeline");
  const [loading, setLoading] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  
  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((current) => current?.message === message ? null : current);
    }, 4000);
  };

  // Modal States
  const [activeModalTask, setActiveModalTask] = useState<Partial<Task> | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Sync RTL Direction and Dark Mode classes with DOM
  useEffect(() => {
    document.dir = settings.language === "ar" ? "rtl" : "ltr";
    localStorage.setItem("timematrix_settings", JSON.stringify(settings));
  }, [settings.language]);

  useEffect(() => {
    if (settings.isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("timematrix_settings", JSON.stringify(settings));
  }, [settings.isDarkMode]);

  // Sync current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Fetch Tasks from API
  const fetchTasks = async (uid: string) => {
    setLoading(true);
    try {
      const data = await fetchFirebaseTasks(uid);
      setTasks(data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  // Sync/Load User Settings from server
  const fetchSettings = async (uid: string) => {
    try {
      const serverSettings = await fetchFirebaseSettings(uid);
      if (serverSettings) {
        setSettings(serverSettings);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  };

  // Load everything on login / startup
  useEffect(() => {
    if (session?.uid) {
      fetchTasks(session.uid);
      fetchSettings(session.uid);
    }
  }, [session?.uid]);

  const handleLoginSuccess = (newSession: UserSession) => {
    localStorage.setItem("timematrix_session", JSON.stringify(newSession));
    setSession(newSession);
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout error:", error);
    }
    localStorage.removeItem("timematrix_session");
    setSession(null);
    setTasks([]);
  };

  // Toggle Language Helper
  const toggleLanguage = async () => {
    let nextLang: 'ar' | 'en' | 'de' = 'en';
    if (settings.language === "ar") {
      nextLang = "en";
    } else if (settings.language === "en") {
      nextLang = "de";
    } else {
      nextLang = "ar";
    }
    const nextSettings = { ...settings, language: nextLang };
    setSettings(nextSettings);
    if (session?.uid) {
      try {
        await saveFirebaseSettings(session.uid, nextSettings);
      } catch (error) {
        console.error("Error saving language preference to server:", error);
      }
    }
  };

  // Toggle Dark Mode Helper
  const toggleDarkMode = async () => {
    const nextDark = !settings.isDarkMode;
    const nextSettings = { ...settings, isDarkMode: nextDark };
    setSettings(nextSettings);
    if (session?.uid) {
      try {
        await saveFirebaseSettings(session.uid, nextSettings);
      } catch (error) {
        console.error("Error saving theme preference to server:", error);
      }
    }
  };

  // TASK OPERATIONS

  const openAddTaskModal = (initialData: Partial<Task>) => {
    setActiveModalTask(initialData);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    if (!session?.uid) return;
    try {
      await saveFirebaseTask(session.uid, taskData);
      fetchTasks(session.uid);
      setIsModalOpen(false);
      setActiveModalTask(null);
      showToast(settings.language === "ar" ? "تم حفظ المهمة بنجاح" : "Task saved successfully");
    } catch (error) {
      console.error("Error saving task:", error);
      showToast(settings.language === "ar" ? "حدث خطأ أثناء حفظ المهمة" : "Error saving task", "error");
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!session?.uid) return;
    try {
      await deleteFirebaseTask(session.uid, taskId);
      fetchTasks(session.uid);
      setIsModalOpen(false);
      setActiveModalTask(null);
      showToast(settings.language === "ar" ? "تم حذف المهمة" : "Task deleted");
    } catch (error) {
      console.error("Error deleting task:", error);
      showToast(settings.language === "ar" ? "حدث خطأ أثناء حذف المهمة" : "Error deleting task", "error");
    }
  };

  // Move a task to a different hour (timeline drag & drop)
  const handleMoveTask = async (taskId: string, targetHour: number) => {
    if (!session?.uid) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    
    const updatedTask = { ...task, hour: targetHour };
    
    // Optimistic update
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));

    try {
      await saveFirebaseTask(session.uid, updatedTask);
    } catch (error) {
      console.error("Error moving task:", error);
      fetchTasks(session.uid);
    }
  };

  const handleToggleComplete = async (task: Task) => {
    if (!session?.uid) return;
    
    const updatedTask = { ...task, isCompleted: !task.isCompleted };
    
    // Optimistic update
    setTasks((prev) => prev.map((t) => (t.id === task.id ? updatedTask : t)));

    try {
      await saveFirebaseTask(session.uid, updatedTask);
    } catch (error) {
      console.error("Error toggling completion:", error);
      fetchTasks(session.uid);
    }
  };

  // Statistics calculation
  const totalTasks = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.isCompleted).length;
  const completionRate = totalTasks > 0 ? (completedTasksCount / totalTasks) * 100 : 0;

  // Extended calculations for the personal dashboard
  const pendingTasksCount = totalTasks - completedTasksCount;
  const urgentImportantCount = tasks.filter((t) => t.priority === "important-urgent" && !t.isCompleted).length;
  
  const currentHour = currentTime.getHours();
  const sortedUpcomingTasks = [...tasks]
    .filter((t) => !t.isCompleted && t.hour >= currentHour)
    .sort((a, b) => a.hour - b.hour);
  const nextTask = sortedUpcomingTasks.length > 0 ? sortedUpcomingTasks[0] : null;

  const formatHour = (h: number): string => {
    const ampm = h >= 12 ? t.pm : t.am;
    const displayHour = h % 12 === 0 ? 12 : h % 12;
    return `${displayHour}:00 ${ampm}`;
  };

  const getGreetingAndQuote = () => {
    const hour = currentTime.getHours();
    const isAr = settings.language === "ar";
    const isDe = settings.language === "de";
    const userName = session?.username || (isAr ? 'ضيف' : isDe ? 'Gast' : 'Guest');

    let greeting = "";
    let message = "";

    if (hour < 12) {
      if (isAr) {
        greeting = `صباح الخير يا ${userName}! ☀️`;
        message = totalTasks === 0 
          ? "يوم جديد، فرص جديدة. ابدأ بإضافة بعض المهام لتنظيم وقتك بذكاء!"
          : `لديك ${pendingTasksCount} مهام متبقية اليوم. فلنجعل هذا الصباح منتجاً!`;
      } else if (isDe) {
        greeting = `Guten Morgen, ${userName}! ☀️`;
        message = totalTasks === 0
          ? "Neuer Tag, neue Chancen. Fügen Sie Aufgaben hinzu, um Ihren Tag intelligent zu planen!"
          : `Sie haben heute noch ${pendingTasksCount} Aufgaben vor sich. Machen wir diesen Morgen produktiv!`;
      } else {
        greeting = `Good morning, ${userName}! ☀️`;
        message = totalTasks === 0
          ? "New day, new opportunities. Start adding some tasks to plan your day smartly!"
          : `You have ${pendingTasksCount} tasks remaining today. Let's make this morning productive!`;
      }
    } else if (hour < 17) {
      if (isAr) {
        greeting = `طاب يومك يا ${userName}! 🌤️`;
        message = totalTasks === 0
          ? "نتمنى لك يوماً رائعاً! هل ترغب في جدولة بعض المهام لفترة ما بعد الظهر؟"
          : `لقد أنجزت ${completedTasksCount} مهمة حتى الآن! واصل هذا العمل الرائع.`;
      } else if (isDe) {
        greeting = `Schönen Nachmittag, ${userName}! 🌤️`;
        message = totalTasks === 0
          ? "Einen schönen Tag noch! Möchten Sie einige Aufgaben für den Nachmittag planen?"
          : `Sie haben bereits ${completedTasksCount} Aufgaben erledigt! Weiter so!`;
      } else {
        greeting = `Good afternoon, ${userName}! 🌤️`;
        message = totalTasks === 0
          ? "Hope you're having a great day! Want to schedule some tasks for the afternoon?"
          : `You've completed ${completedTasksCount} tasks so far! Keep up the amazing work.`;
      }
    } else {
      if (isAr) {
        greeting = `مساء الخير يا ${userName}! 🌙`;
        message = pendingTasksCount === 0 && totalTasks > 0
          ? "عمل مذهل! لقد أكملت جميع مهامك اليوم بنجاح. استمتع بمسائك! 🎉"
          : `أمسية سعيدة! متبقي ${pendingTasksCount} مهام لإنهائها اليوم.`;
      } else if (isDe) {
        greeting = `Guten Abend, ${userName}! 🌙`;
        message = pendingTasksCount === 0 && totalTasks > 0
          ? "Großartige Arbeit! Sie haben alle Aufgaben für heute erledigt. Genießen Sie Ihren Abend! 🎉"
          : `Einen schönen Abend! Noch ${pendingTasksCount} Aufgaben übrig für heute.`;
      } else {
        greeting = `Good evening, ${userName}! 🌙`;
        message = pendingTasksCount === 0 && totalTasks > 0
          ? "Amazing job! You have completed all your tasks for today. Enjoy your evening! 🎉"
          : `Good evening! Just ${pendingTasksCount} tasks left to wrap up today.`;
      }
    }

    return { greeting, message };
  };

  const t = translations[settings.language];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-300">
      
      {/* Header component */}
      <Header
        session={session}
        settings={settings}
        onToggleLanguage={toggleLanguage}
        onToggleDarkMode={toggleDarkMode}
        onLogout={handleLogout}
        completionRate={completionRate}
        totalTasks={totalTasks}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col justify-start">
        {!session ? (
          /* Authentication Screen */
          <AuthView settings={settings} onLoginSuccess={handleLoginSuccess} />
        ) : (
          /* Main Workspace Dashboard */
          <div className="space-y-6">
            
            {/* Elegant Welcome & Analytics Board */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              
              {/* Personalized Greetings Card */}
              <div className="lg:col-span-2 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 dark:from-slate-900/90 dark:via-slate-900/75 dark:to-violet-950/40 border border-slate-800 dark:border-slate-800/80 p-6 rounded-2xl text-white shadow-lg shadow-indigo-950/10 flex flex-col justify-between min-h-[140px] group transition-all duration-300 hover:shadow-indigo-950/20">
                {/* Decorative background glows */}
                <div className="absolute -right-12 -top-12 w-40 h-40 bg-violet-600/10 rounded-full blur-2xl group-hover:bg-violet-600/15 transition-colors duration-500"></div>
                <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-indigo-600/10 rounded-full blur-2xl group-hover:bg-indigo-600/15 transition-colors duration-500"></div>
                
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="p-1 rounded-lg bg-white/10 border border-white/5 backdrop-blur-sm text-violet-300">
                      <Sparkles className="w-4 h-4 animate-pulse" />
                    </span>
                    <span className="text-[10px] font-bold tracking-wider text-violet-300 uppercase font-mono">
                      {settings.language === "ar" ? "لوحة التحكم الشخصية" : settings.language === "de" ? "Persönliches Dashboard" : "Personal Workspace"}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight mb-1 text-slate-100">
                    {getGreetingAndQuote().greeting}
                  </h2>
                  <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
                    {getGreetingAndQuote().message}
                  </p>
                </div>
                
                <div className="relative z-10 border-t border-white/10 pt-4 mt-4 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <div className="flex items-center gap-1.5 bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>{settings.language === "ar" ? "متصل كـ " : settings.language === "de" ? "Angemeldet als " : "Connected as "}</span>
                    <span className="text-slate-200 font-semibold">{session?.username}</span>
                  </div>
                  
                  <span className="font-mono text-slate-300/80">
                    {currentTime.toLocaleDateString(
                      settings.language === "ar" ? "ar-EG" : settings.language === "de" ? "de-DE" : "en-US",
                      { weekday: "long", month: "short", day: "numeric" }
                    )}
                  </span>
                </div>
              </div>

              {/* Dynamic Key metrics Bento-grid style */}
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                
                {/* Metric 1: Urgent Priority hotspot */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 group">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                      {settings.language === "ar" ? "العاجل والمهم" : settings.language === "de" ? "Wichtig & Dringend" : "Urgent & Important"}
                    </p>
                    <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                      {urgentImportantCount} <span className="text-xs font-semibold text-slate-400">{settings.language === "ar" ? "متبقية" : settings.language === "de" ? "übrig" : "left"}</span>
                    </p>
                  </div>
                  <div className={`p-2.5 rounded-xl transition-all duration-300 ${
                    urgentImportantCount > 0 
                      ? "bg-rose-50 dark:bg-rose-950/20 text-rose-500 group-hover:scale-110" 
                      : "bg-slate-50 dark:bg-slate-800/60 text-slate-400 group-hover:scale-110"
                  }`}>
                    <AlertCircle className="w-5 h-5" />
                  </div>
                </div>

                {/* Metric 2: Next Scheduled Task preview */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 group">
                  <div className="space-y-1 min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                      {settings.language === "ar" ? "المهمة القادمة" : settings.language === "de" ? "Nächste Aufgabe" : "Next Up"}
                    </p>
                    {nextTask ? (
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate pr-2">
                          {nextTask.name}
                        </p>
                        <p className="text-[10px] text-violet-500 dark:text-violet-400 font-mono flex items-center gap-1 mt-0.5 font-bold">
                          <Clock className="w-3 h-3" />
                          <span>{formatHour(nextTask.hour)} ({nextTask.duration} {t.hoursSuffix})</span>
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs font-medium text-slate-400 italic">
                        {settings.language === "ar" ? "لا مهام قادمة" : settings.language === "de" ? "Keine anstehenden Aufgaben" : "No upcoming tasks"}
                      </p>
                    )}
                  </div>
                  <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/20 text-violet-500 shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>

              </div>

            </div>
            
            {/* View Mode Tabs & Add Task Float */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-3 rounded-2xl shadow-sm transition-all">
              
              {/* Tab Toggles */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800 rounded-xl w-full sm:w-auto">
                {/* Timeline */}
                <button
                  onClick={() => setViewMode("timeline")}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "timeline"
                      ? "bg-white dark:bg-slate-700 text-violet-600 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}
                >
                  <CalendarClock className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.timeline}</span>
                </button>

                {/* Matrix */}
                <button
                  onClick={() => setViewMode("matrix")}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "matrix"
                      ? "bg-white dark:bg-slate-700 text-violet-600 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.matrix}</span>
                </button>

                {/* List View */}
                <button
                  onClick={() => setViewMode("list")}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "list"
                      ? "bg-white dark:bg-slate-700 text-violet-600 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}
                >
                  <ListTodo className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.listView}</span>
                </button>

                {/* Stats View */}
                <button
                  onClick={() => setViewMode("stats")}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "stats"
                      ? "bg-white dark:bg-slate-700 text-violet-600 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.stats}</span>
                </button>
              </div>

              {/* Master Add Button */}
              <button
                onClick={() =>
                  openAddTaskModal({
                    hour: new Date().getHours(),
                    duration: 1,
                    priority: "important-urgent",
                    recurrence: "none",
                  })
                }
                className="w-full sm:w-auto px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-violet-100 dark:hover:shadow-none transition-all flex items-center justify-center gap-1.5 text-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.addTask}</span>
              </button>
            </div>

            {/* Dashboard Display Area */}
            {loading ? (
              <div className="flex flex-col items-center justify-center min-h-[300px]">
                <Loader2 className="w-8 h-8 text-violet-600 animate-spin mb-2" />
                <span className="text-xs text-slate-400">
                  {settings.language === "ar" ? "جاري تحميل المهام..." : "Loading tasks..."}
                </span>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={viewMode}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                >
                  {viewMode === "timeline" && (
                    <TimelineView
                      tasks={tasks}
                      settings={settings}
                      onEditTask={(task) => openAddTaskModal(task)}
                      onAddTaskAtHour={(h) =>
                        openAddTaskModal({
                          hour: h,
                          duration: 1,
                          priority: "important-urgent",
                          recurrence: "none",
                        })
                      }
                      onMoveTask={handleMoveTask}
                      currentTime={currentTime}
                    />
                  )}

                  {viewMode === "matrix" && (
                    <MatrixView
                      tasks={tasks}
                      settings={settings}
                      onEditTask={(task) => openAddTaskModal(task)}
                      onAddTaskAtPriority={(priority) =>
                        openAddTaskModal({
                          hour: new Date().getHours(),
                          duration: 1,
                          priority,
                          recurrence: "none",
                        })
                      }
                    />
                  )}

                  {viewMode === "list" && (
                    <ListView
                      tasks={tasks}
                      settings={settings}
                      onEditTask={(task) => openAddTaskModal(task)}
                      onToggleComplete={handleToggleComplete}
                    />
                  )}
                  {viewMode === "stats" && (
                    <StatsView tasks={tasks} settings={settings} />
                  )}
                </motion.div>
              </AnimatePresence>
            )}

          </div>
        )}
      </main>

      {/* Task Creation / Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <TaskModal
            task={activeModalTask}
            settings={settings}
            onClose={() => {
              setIsModalOpen(false);
              setActiveModalTask(null);
            }}
            onSave={handleSaveTask}
            onDelete={activeModalTask?.id ? handleDeleteTask : undefined}
          />
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl shadow-xl z-50 flex items-center gap-3 border ${
              toast.type === "success" 
                ? "bg-emerald-50 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200" 
                : toast.type === "error"
                ? "bg-rose-50 dark:bg-rose-950/90 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
            }`}
          >
            {toast.type === "success" ? (
              <Sparkles className="w-5 h-5 shrink-0" />
            ) : toast.type === "error" ? (
              <AlertCircle className="w-5 h-5 shrink-0" />
            ) : null}
            <span className="text-sm font-semibold">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer credits */}
      <footer className="py-4 border-t border-slate-100 dark:border-slate-800/60 text-center text-[10px] text-slate-400 select-none">
        <p>© 2026 Time Matrix. {t.designedBy}</p>
      </footer>

    </div>
  );
}
