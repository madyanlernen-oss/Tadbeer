import React, { useEffect, useRef } from "react";
import { Task, UserSettings, translations } from "../types";
import { Plus, CheckCircle, Clock } from "lucide-react";
import { motion } from "motion/react";

interface TimelineViewProps {
  tasks: Task[];
  settings: UserSettings;
  onEditTask: (task: Task) => void;
  onAddTaskAtHour: (hour: number) => void;
  onMoveTask: (taskId: string, targetHour: number) => void;
  currentTime: Date;
}

export const getPriorityStyles = (priority: string) => {
  switch (priority) {
    case "important-urgent":
      return {
        bg: "bg-rose-50/90 hover:bg-rose-100/90 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-200",
        dot: "bg-rose-500",
        label_ar: "🔴 هام وعاجل",
        label_en: "🔴 Important & Urgent",
      };
    case "important-not-urgent":
      return {
        bg: "bg-amber-50/90 hover:bg-amber-100/90 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-200",
        dot: "bg-amber-500",
        label_ar: "🟡 هام وغير عاجل",
        label_en: "🟡 Important & Not Urgent",
      };
    case "urgent-not-important":
      return {
        bg: "bg-sky-50/90 hover:bg-sky-100/90 border-sky-200 text-sky-800 dark:bg-sky-950/20 dark:border-sky-900/30 dark:text-sky-200",
        dot: "bg-sky-500",
        label_ar: "🔵 عاجل وغير هام",
        label_en: "🔵 Urgent & Not Important",
      };
    default:
      return {
        bg: "bg-slate-50/90 hover:bg-slate-100/90 border-slate-200 text-slate-700 dark:bg-slate-800/40 dark:border-slate-700/30 dark:text-slate-300",
        dot: "bg-slate-400",
        label_ar: "⚪ غير هام وغير عاجل",
        label_en: "⚪ Not Important & Not Urgent",
      };
  }
};

export const TimelineView: React.FC<TimelineViewProps> = ({
  tasks,
  settings,
  onEditTask,
  onAddTaskAtHour,
  onMoveTask,
  currentTime,
}) => {
  const lang = settings.language;
  const t = translations[lang];
  const containerRef = useRef<HTMLDivElement>(null);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const HOUR_HEIGHT = 80; // height in px of 1 hour row

  // Format hour display
  const formatHour = (h: number) => {
    const isPm = h >= 12;
    const displayHour = h % 12 === 0 ? 12 : h % 12;
    const suffix = isPm ? t.pm : t.am;
    return `${displayHour}:00 ${suffix}`;
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (e: React.DragEvent, targetHour: number) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/plain");
    if (taskId) {
      onMoveTask(taskId, targetHour);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Scroll current time into view on load
  useEffect(() => {
    if (containerRef.current) {
      const currentHour = currentTime.getHours();
      const currentMinutes = currentTime.getMinutes();
      const scrollPosition = (currentHour + currentMinutes / 60) * HOUR_HEIGHT - 150;
      containerRef.current.scrollTop = Math.max(0, scrollPosition);
    }
  }, []);

  // Calculate live indicator top position
  const currentHour = currentTime.getHours();
  const currentMinutes = currentTime.getMinutes();
  const minutesSinceMidnight = currentHour * 60 + currentMinutes;
  const liveIndicatorTop = (minutesSinceMidnight / 1440) * (24 * HOUR_HEIGHT);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col transition-colors duration-300">
      
      {/* Scrollable Timeline */}
      <div
        ref={containerRef}
        className="relative overflow-y-auto max-h-[640px] pr-2 scroll-smooth border border-slate-100 dark:border-slate-800 rounded-2xl"
      >
        <div className="relative" style={{ height: `${24 * HOUR_HEIGHT}px` }}>
          
          {/* Live Indicator Line */}
          <div
            className="absolute left-0 right-0 z-10 flex items-center pointer-events-none transition-all duration-1000"
            style={{ top: `${liveIndicatorTop}px` }}
          >
            {/* Pulsing red point */}
            <div className="w-3 h-3 rounded-full bg-rose-500 animate-pulse border-2 border-white dark:border-slate-900 -ms-1.5" />
            <div className="flex-1 h-0.5 bg-rose-500/80 relative">
              <span className="absolute start-3 -top-2 px-1.5 py-0.5 text-[9px] font-bold text-white bg-rose-500 rounded">
                {currentTime.toLocaleTimeString(lang === "ar" ? "ar-EG" : "en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>

          {/* Grid Rows */}
          {hours.map((h) => {
            const hourTasks = tasks.filter((task) => task.hour === h);

            return (
              <div
                key={h}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, h)}
                className="absolute left-0 right-0 border-b border-dashed border-slate-100 dark:border-slate-800/60 group flex"
                style={{ top: `${h * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
              >
                {/* Time Label Side */}
                <div className="w-20 sm:w-24 shrink-0 flex items-center justify-center border-e border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 select-none">
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1 font-mono">
                    {formatHour(h)}
                  </span>
                </div>

                {/* Tasks Container Row */}
                <div className="flex-1 relative p-1.5 flex gap-2 overflow-x-auto items-center">
                  
                  {/* Task list in this hour slot */}
                  {hourTasks.map((task) => {
                    const styles = getPriorityStyles(task.priority);
                    return (
                      <motion.div
                        key={task.id}
                        layoutId={`task-${task.id}`}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onClick={() => onEditTask(task)}
                        className={`group/card relative h-full min-w-[140px] sm:min-w-[180px] p-2.5 rounded-xl border flex flex-col justify-between cursor-pointer select-none transition-all shadow-sm ${styles.bg} ${
                          task.isCompleted ? "opacity-60 line-through decoration-slate-400" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1 leading-snug">
                            {task.name}
                          </h4>
                          {task.isCompleted && (
                            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                          )}
                        </div>

                        {/* Badges */}
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-[9px] font-bold flex items-center gap-1 bg-white/60 dark:bg-slate-900/40 px-1.5 py-0.5 rounded-md text-slate-500 dark:text-slate-400 font-mono">
                            <Clock className="w-2.5 h-2.5" />
                            {task.duration} {t.hoursSuffix}
                          </span>
                          <span className="text-[10px]">
                            {task.recurrence !== "none" && (task.recurrence === "daily" ? "🔁" : "🔁🗓️")}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Hover Quick Add Area */}
                  <button
                    onClick={() => onAddTaskAtHour(h)}
                    className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-600 dark:bg-violet-950/40 dark:hover:bg-violet-900/50 dark:text-violet-400 text-xs font-semibold border border-dashed border-violet-200 dark:border-violet-800 absolute top-1/2 left-4 -translate-y-1/2 transition-all cursor-pointer shadow-sm shadow-violet-100/40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === "ar" ? "أضف مهمة" : "Add task"}</span>
                  </button>

                </div>
              </div>
            );
          })}

        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-400 dark:text-slate-500">
        <span>💡 {lang === "ar" ? "اسحب وأسقط المهمة لنقلها لساعة أخرى" : "Drag and drop any task card to schedule it at another hour"}</span>
      </div>

    </div>
  );
};
