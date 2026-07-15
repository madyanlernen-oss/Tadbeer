export type Priority =
  | 'important-urgent'       // 🔴 مهم وعاجل (Coral Red)
  | 'important-not-urgent'   // 🟡 مهم وغير عاجل (Gold Yellow)
  | 'urgent-not-important'   // 🔵 عاجل وغير مهم (Light Sky Blue)
  | 'not-important-not-urgent'; // ⚪ غير مهم وغير عاجل (Light Gray/Beige)

export type Recurrence = 'none' | 'daily' | 'weekly';

export interface Task {
  id: string;
  userId?: string;
  name: string;
  hour: number; // 0 to 23
  duration: number; // in hours, e.g. 1, 2, 3
  priority: Priority;
  recurrence: Recurrence;
  notes: string;
  isCompleted: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ViewMode = 'timeline' | 'matrix' | 'list' | 'stats';

export interface UserSession {
  token: string;
  username: string;
  uid: string;
}

export interface UserSettings {
  language: 'ar' | 'en' | 'de';
  isDarkMode: boolean;
}

export interface TranslationDict {
  appName: string;
  designedBy: string;
  username: string;
  password: string;
  login: string;
  register: string;
  logout: string;
  noAccountYet: string;
  alreadyHaveAccount: string;
  timeline: string;
  matrix: string;
  listView: string;
  stats: string;
  importantUrgent: string;
  importantNotUrgent: string;
  urgentNotImportant: string;
  notImportantNotUrgent: string;
  addTask: string;
  editTask: string;
  taskName: string;
  taskNamePlaceholder: string;
  hourLabel: string;
  durationLabel: string;
  notesLabel: string;
  notesPlaceholder: string;
  recurrenceLabel: string;
  recurrenceNone: string;
  recurrenceDaily: string;
  recurrenceWeekly: string;
  save: string;
  cancel: string;
  delete: string;
  noTasks: string;
  progressText: string;
  hoursSuffix: string;
  am: string;
  pm: string;
  invalidFields: string;
  darkMode: string;
  lightMode: string;
}

export const translations: Record<'ar' | 'en' | 'de', TranslationDict> = {
  ar: {
    appName: "مصفوفة الوقت",
    designedBy: "مصمم بواسطة: Madyan",
    username: "اسم المستخدم",
    password: "كلمة المرور",
    login: "تسجيل الدخول",
    register: "إنشاء حساب جديد",
    logout: "تسجيل الخروج",
    noAccountYet: "ليس لديك حساب؟ سجل الآن",
    alreadyHaveAccount: "لديك حساب بالفعل؟ سجل الدخول",
    timeline: "الجدول الزمني",
    matrix: "مصفوفة أيزنهاور",
    listView: "قائمة المهام",
    stats: "الإحصائيات والبيانات",
    importantUrgent: "مهم وعاجل",
    importantNotUrgent: "مهم وغير عاجل",
    urgentNotImportant: "عاجل وغير مهم",
    notImportantNotUrgent: "غير مهم وغير عاجل",
    addTask: "إضافة مهمة جديدة",
    editTask: "تعديل المهمة",
    taskName: "اسم المهمة",
    taskNamePlaceholder: "اكتب اسم المهمة هنا...",
    hourLabel: "الساعة المحددة",
    durationLabel: "المدة المتوقعة (ساعات)",
    notesLabel: "ملاحظات إضافية (اختياري)",
    notesPlaceholder: "اكتب تفاصيل إضافية هنا...",
    recurrenceLabel: "خيار التكرار",
    recurrenceNone: "بدون تكرار",
    recurrenceDaily: "يومي",
    recurrenceWeekly: "أسبوعي",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    noTasks: "لا توجد مهام مضافة اليوم. اضغط لإضافة مهمة!",
    progressText: "نسبة إنجاز مهام اليوم",
    hoursSuffix: "ساعة",
    am: "ص",
    pm: "م",
    invalidFields: "يرجى تعبئة جميع الحقول المطلوبة بشكل صحيح",
    darkMode: "الوضع الداكن",
    lightMode: "الوضع المضيء",
  },
  en: {
    appName: "Time Matrix",
    designedBy: "Designed by: Madyan",
    username: "Username",
    password: "Password",
    login: "Login",
    register: "Register New Account",
    logout: "Logout",
    noAccountYet: "Don't have an account? Sign up",
    alreadyHaveAccount: "Already have an account? Log in",
    timeline: "Timeline",
    matrix: "Eisenhower Matrix",
    listView: "Task List",
    stats: "Stats & Data",
    importantUrgent: "Important & Urgent",
    importantNotUrgent: "Important & Not Urgent",
    urgentNotImportant: "Urgent & Not Important",
    notImportantNotUrgent: "Not Important & Not Urgent",
    addTask: "Add New Task",
    editTask: "Edit Task",
    taskName: "Task Name",
    taskNamePlaceholder: "Type task name here...",
    hourLabel: "Scheduled Hour",
    durationLabel: "Expected Duration (hours)",
    notesLabel: "Additional Notes (optional)",
    notesPlaceholder: "Type additional details here...",
    recurrenceLabel: "Recurrence Option",
    recurrenceNone: "No recurrence",
    recurrenceDaily: "Daily",
    recurrenceWeekly: "Weekly",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    noTasks: "No tasks scheduled for today. Click anywhere to add a task!",
    progressText: "Today's Task Progress",
    hoursSuffix: "hr",
    am: "AM",
    pm: "PM",
    invalidFields: "Please fill all required fields correctly",
    darkMode: "Dark Mode",
    lightMode: "Light Mode",
  },
  de: {
    appName: "Zeitmatrix",
    designedBy: "Entworfen von: Madyan",
    username: "Benutzername",
    password: "Passwort",
    login: "Anmelden",
    register: "Registrieren",
    logout: "Abmelden",
    noAccountYet: "Noch kein Konto? Registrieren",
    alreadyHaveAccount: "Bereits ein Konto? Anmelden",
    timeline: "Zeitplan",
    matrix: "Eisenhower-Matrix",
    listView: "Aufgabenliste",
    stats: "Statistiken & Daten",
    importantUrgent: "Wichtig & Dringend",
    importantNotUrgent: "Wichtig & Nicht Dringend",
    urgentNotImportant: "Dringend & Nicht Wichtig",
    notImportantNotUrgent: "Nicht Wichtig & Nicht Dringend",
    addTask: "Aufgabe hinzufügen",
    editTask: "Aufgabe bearbeiten",
    taskName: "Aufgabenname",
    taskNamePlaceholder: "Aufgabennamen eingeben...",
    hourLabel: "Geplante Stunde",
    durationLabel: "Erwartete Dauer (Std)",
    notesLabel: "Zusätzliche Notizen (optional)",
    notesPlaceholder: "Zusätzliche Details eingeben...",
    recurrenceLabel: "Wiederholungsoption",
    recurrenceNone: "Keine Wiederholung",
    recurrenceDaily: "Täglich",
    recurrenceWeekly: "Wöchentlich",
    save: "Speichern",
    cancel: "Abbrechen",
    delete: "Löschen",
    noTasks: "Keine Aufgaben für heute geplant. Klicken Sie, um eine hinzuzufügen!",
    progressText: "Heutiger Aufgabenfortschritt",
    hoursSuffix: "Std",
    am: "AM",
    pm: "PM",
    invalidFields: "Bitte füllen Sie alle erforderlichen Felder korrekt aus",
    darkMode: "Dunkelmodus",
    lightMode: "Heller Modus",
  }
};
