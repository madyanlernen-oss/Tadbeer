import React, { useState } from "react";
import { Priority, Task, UserSettings, translations } from "../types";
import { getPriorityStyles } from "./TimelineView";
import { Clock, Search, Filter, CheckCircle2, Circle, ArrowUpDown, CalendarClock, Eye } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ListViewProps {
  tasks: Task[];
  settings: UserSettings;
  onEditTask: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
}

type SortOption = "time" | "priority" | "status";

export const ListView: React.FC<ListViewProps> = ({
  tasks,
  settings,
  onEditTask,
  onToggleComplete,
}) => {
  const lang = settings.language;
  const t = translations[lang];

  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("time");

  // Format hour display
  const formatHour = (h: number) => {
    const isPm = h >= 12;
    const displayHour = h % 12 === 0 ? 12 : h % 12;
    const suffix = isPm ? t.pm : t.am;
    return `${displayHour}:00 ${suffix}`;
  };

  // Filtering
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.name.toLowerCase().includes(search.toLowerCase()) || 
                          (task.notes && task.notes.toLowerCase().includes(search.toLowerCase()));
    const matchesPriority = filterPriority === "all" || task.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  // Sorting
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "time") {
      return a.hour - b.hour;
    }
    if (sortBy === "priority") {
      const priorityOrder: Record<Priority, number> = {
        "important-urgent": 1,
        "important-not-urgent": 2,
        "urgent-not-important": 3,
        "not-important-not-urgent": 4,
      };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    if (sortBy === "status") {
      return (a.isCompleted ? 1 : 0) - (b.isCompleted ? 0 : 1);
    }
    return 0;
  });

  const priorityFilters = [
    { value: "all", label: lang === "ar" ? "الكل" : "All" },
    { value: "important-urgent", label: t.importantUrgent },
    { value: "important-not-urgent", label: t.importantNotUrgent },
    { value: "urgent-not-important", label: t.urgentNotImportant },
    { value: "not-important-not-urgent", label: t.notImportantNotUrgent },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm transition-colors duration-300">
      
      {/* Search & Sort Panel */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
        
        {/* Search Input */}
        <div className="relative w-full md:max-w-xs">
          <span className="absolute inset-y-0 start-0 flex items-center ps-3.5 text-slate-400 dark:text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === "ar" ? "ابحث عن مهمة..." : "Search for a task..."}
            className="w-full ps-10 pe-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
          />
        </div>

        {/* Filter and Sort Toggles */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Sort selection */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 p-1 rounded-xl border border-slate-150 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <button
              onClick={() => setSortBy("time")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                sortBy === "time" ? "bg-white dark:bg-slate-700 shadow-sm text-violet-600 dark:text-white" : ""
              }`}
            >
              {lang === "ar" ? "الوقت" : "Time"}
            </button>
            <button
              onClick={() => setSortBy("priority")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                sortBy === "priority" ? "bg-white dark:bg-slate-700 shadow-sm text-violet-600 dark:text-white" : ""
              }`}
            >
              {lang === "ar" ? "الأولوية" : "Priority"}
            </button>
            <button
              onClick={() => setSortBy("status")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                sortBy === "status" ? "bg-white dark:bg-slate-700 shadow-sm text-violet-600 dark:text-white" : ""
              }`}
            >
              {lang === "ar" ? "الحالة" : "Status"}
            </button>
          </div>
        </div>

      </div>

      {/* Horizontal Priority Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-4 border-b border-slate-100 dark:border-slate-800/80">
        <Filter className="w-4 h-4 text-slate-400 shrink-0 select-none" />
        <div className="flex items-center gap-1.5">
          {priorityFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilterPriority(f.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                filterPriority === f.value
                  ? "bg-violet-600 text-white shadow-md shadow-violet-100 dark:shadow-none"
                  : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-800"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task List container */}
      <div className="space-y-3 min-h-[250px]">
        {sortedTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-800/40 flex items-center justify-center mb-4 border border-slate-100 dark:border-slate-800">
              <CalendarClock className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {lang === "ar" ? "لم نجد أي مهام مطابقة" : "No matching tasks found"}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs">
              {lang === "ar" 
                ? "جرب كتابة عبارة بحث أخرى أو إضافة مهام جديدة للتصنيف المختار"
                : "Try changing your search query or add a new task to this priority category"}
            </p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {sortedTasks.map((task) => {
              const styles = getPriorityStyles(task.priority);
              const label = lang === "ar" ? styles.label_ar : styles.label_en;

              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={`p-4 rounded-2xl border border-slate-150 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    task.isCompleted ? "opacity-60 bg-slate-50/50 dark:bg-slate-900/40" : ""
                  }`}
                >
                  {/* Left content: Checkbox + Title + Meta */}
                  <div className="flex items-start gap-3 min-w-0">
                    
                    {/* Circle Toggle Checkbox */}
                    <button
                      onClick={() => onToggleComplete(task)}
                      className="mt-0.5 p-1 rounded-full text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors shrink-0 cursor-pointer"
                    >
                      {task.isCompleted ? (
                        <CheckCircle2 className="w-5.5 h-5.5 text-emerald-500 fill-emerald-50 dark:fill-none" />
                      ) : (
                        <Circle className="w-5.5 h-5.5 text-slate-300 dark:text-slate-600 hover:scale-105 transition-transform" />
                      )}
                    </button>

                    {/* Title & metadata */}
                    <div className="min-w-0">
                      <p className={`text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 leading-snug truncate ${
                        task.isCompleted ? "line-through text-slate-400 dark:text-slate-500" : ""
                      }`}>
                        {task.name}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2">
                        
                        {/* Time */}
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-100 dark:border-slate-700/80">
                          <Clock className="w-3 h-3 text-violet-500" />
                          <span>{formatHour(task.hour)}</span>
                          <span>•</span>
                          <span>{task.duration} {t.hoursSuffix}</span>
                        </span>

                        {/* Priority Badge */}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border flex items-center gap-1 ${styles.bg}`}>
                          <span>{label}</span>
                        </span>

                        {/* Recurrence Badge */}
                        {task.recurrence !== "none" && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-900/40">
                            🔁 {task.recurrence === "daily" ? t.recurrenceDaily : t.recurrenceWeekly}
                          </span>
                        )}
                      </div>

                      {/* Notes snippet */}
                      {task.notes && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 line-clamp-2 bg-slate-50/50 dark:bg-slate-800/20 p-2 rounded-xl border border-slate-100/50 dark:border-slate-800/40">
                          {task.notes}
                        </p>
                      )}

                    </div>

                  </div>

                  {/* Right side: Click to Edit */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => onEditTask(task)}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-violet-600 hover:border-violet-300 dark:hover:text-violet-300 dark:hover:border-violet-800 text-xs font-bold transition-all flex items-center gap-1 bg-slate-50/30 dark:bg-slate-900 cursor-pointer hover:scale-105"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{lang === "ar" ? "تفاصيل" : "Details"}</span>
                    </button>
                  </div>

                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

    </div>
  );
};
