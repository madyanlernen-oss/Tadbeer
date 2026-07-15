import React from "react";
import { Priority, Task, UserSettings, translations } from "../types";
import { Plus, CheckCircle2, Clock, Flame, CalendarRange, Bell, Sparkles } from "lucide-react";
import { getPriorityStyles } from "./TimelineView";
import { motion } from "motion/react";

interface MatrixViewProps {
  tasks: Task[];
  settings: UserSettings;
  onEditTask: (task: Task) => void;
  onAddTaskAtPriority: (priority: Priority) => void;
}

export const MatrixView: React.FC<MatrixViewProps> = ({
  tasks,
  settings,
  onEditTask,
  onAddTaskAtPriority,
}) => {
  const lang = settings.language;
  const t = translations[lang];

  const quadrants: {
    priority: Priority;
    title: string;
    description: string;
    icon: React.ReactNode;
    colorClasses: string;
    accentText: string;
    borderColor: string;
  }[] = [
    {
      priority: "important-urgent",
      title: t.importantUrgent,
      description: lang === "ar" ? "افعلها الآن وبسرعة" : "Do it now, prioritize first",
      icon: <Flame className="w-5 h-5 text-rose-500 animate-pulse" />,
      colorClasses: "bg-rose-50/50 dark:bg-rose-950/10",
      accentText: "text-rose-700 dark:text-rose-400",
      borderColor: "border-rose-200/80 dark:border-rose-900/40",
    },
    {
      priority: "important-not-urgent",
      title: t.importantNotUrgent,
      description: lang === "ar" ? "خطط لها وجدولها في يومك" : "Schedule it on your timeline",
      icon: <CalendarRange className="w-5 h-5 text-amber-500" />,
      colorClasses: "bg-amber-50/50 dark:bg-amber-950/10",
      accentText: "text-amber-700 dark:text-amber-400",
      borderColor: "border-amber-200/80 dark:border-amber-900/40",
    },
    {
      priority: "urgent-not-important",
      title: t.urgentNotImportant,
      description: lang === "ar" ? "فوضها لشخص آخر أو أنجزها بسرعة" : "Delegate or quick execution",
      icon: <Bell className="w-5 h-5 text-sky-500" />,
      colorClasses: "bg-sky-50/50 dark:bg-sky-950/10",
      accentText: "text-sky-700 dark:text-sky-400",
      borderColor: "border-sky-200/80 dark:border-sky-900/40",
    },
    {
      priority: "not-important-not-urgent",
      title: t.notImportantNotUrgent,
      description: lang === "ar" ? "تخلص منها أو افعلها لاحقاً في وقت الفراغ" : "Eliminate or postpone for later",
      icon: <Sparkles className="w-5 h-5 text-slate-500" />,
      colorClasses: "bg-slate-50/50 dark:bg-slate-800/10",
      accentText: "text-slate-700 dark:text-slate-400",
      borderColor: "border-slate-200/80 dark:border-slate-800/60",
    },
  ];

  const formatHour = (h: number) => {
    const isPm = h >= 12;
    const displayHour = h % 12 === 0 ? 12 : h % 12;
    const suffix = isPm ? t.pm : t.am;
    return `${displayHour}:00 ${suffix}`;
  };

  return (
    <div className="space-y-6">
      
      {/* 2x2 Matrix Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {quadrants.map((q, idx) => {
          const quadrantTasks = tasks.filter((task) => task.priority === q.priority);

          return (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              key={q.priority}
              className={`rounded-3xl border ${q.borderColor} ${q.colorClasses} p-5 flex flex-col h-[320px] transition-all duration-300 relative group hover:shadow-xl dark:hover:shadow-none hover:border-opacity-100`}
            >
              
              {/* Quadrant Header */}
              <div className="flex items-start justify-between gap-3 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700">
                    {q.icon}
                  </div>
                  <div>
                    <h3 className={`text-sm sm:text-base font-bold ${q.accentText}`}>
                      {q.title}
                    </h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                      {q.description}
                    </p>
                  </div>
                </div>

                {/* Quick Add Button */}
                <button
                  onClick={() => onAddTaskAtPriority(q.priority)}
                  className={`p-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-150 dark:border-slate-700 transition-all flex items-center gap-1 text-xs font-bold shadow-sm cursor-pointer hover:scale-105`}
                  title={t.addTask}
                >
                  <Plus className="w-4 h-4 text-violet-500" />
                </button>
              </div>

              {/* Quadrant Task List */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {quadrantTasks.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4 gap-2 opacity-50">
                    <div className={`p-2 rounded-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700`}>
                      {React.cloneElement(q.icon as React.ReactElement, { className: "w-6 h-6 text-slate-400 dark:text-slate-500" })}
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                      {lang === "ar" ? "المربع فارغ" : "Empty Quadrant"}
                    </p>
                  </div>
                ) : (
                  quadrantTasks.map((task) => {
                    const cardStyle = getPriorityStyles(task.priority);
                    return (
                      <motion.div
                        key={task.id}
                        layoutId={`task-${task.id}`}
                        onClick={() => onEditTask(task)}
                        className={`p-3 rounded-2xl border bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 flex items-center justify-between gap-3 cursor-pointer transition-all shadow-sm ${
                          task.isCompleted ? "opacity-60" : ""
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {/* Dot status */}
                          <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${cardStyle.dot}`} />
                          
                          <div className="min-w-0">
                            <p className={`text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 truncate leading-snug ${
                              task.isCompleted ? "line-through text-slate-400 dark:text-slate-500" : ""
                            }`}>
                              {task.name}
                            </p>
                            <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 text-violet-500" />
                              <span>{formatHour(task.hour)}</span>
                              <span>•</span>
                              <span>{task.duration} {t.hoursSuffix}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {task.isCompleted && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          )}
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>

            </motion.div>
          );
        })}
      </div>

    </div>
  );
};
