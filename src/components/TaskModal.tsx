import React, { useState, useEffect } from "react";
import { Priority, Recurrence, Task, UserSettings, translations } from "../types";
import { X, Trash2, Check, Clock, Repeat, FileText, LayoutGrid } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TaskModalProps {
  task: Partial<Task> | null;
  settings: UserSettings;
  onClose: () => void;
  onSave: (taskData: Partial<Task>) => void;
  onDelete?: (taskId: string) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  task,
  settings,
  onClose,
  onSave,
  onDelete,
}) => {
  const lang = settings.language;
  const t = translations[lang];

  const [name, setName] = useState("");
  const [hour, setHour] = useState(12);
  const [duration, setDuration] = useState(1);
  const [priority, setPriority] = useState<Priority>("important-urgent");
  const [recurrence, setRecurrence] = useState<Recurrence>("none");
  const [notes, setNotes] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (task) {
      setName(task.name || "");
      setHour(typeof task.hour === "number" ? task.hour : 12);
      setDuration(task.duration || 1);
      setPriority(task.priority || "important-urgent");
      setRecurrence(task.recurrence || "none");
      setNotes(task.notes || "");
      setIsCompleted(task.isCompleted || false);
    }
    setIsDeleting(false);
  }, [task]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: task?.id,
      name: name.trim(),
      hour,
      duration,
      priority,
      recurrence,
      notes: notes.trim(),
      isCompleted,
    });
  };

  const hoursArray = Array.from({ length: 24 }, (_, i) => i);

  const formatHourLabel = (h: number) => {
    const isPm = h >= 12;
    const displayHour = h % 12 === 0 ? 12 : h % 12;
    const suffix = isPm ? t.pm : t.am;
    return `${displayHour}:00 ${suffix}`;
  };

  const priorityOptions: { value: Priority; label: string; colorClass: string; activeClass: string }[] = [
    {
      value: "important-urgent",
      label: t.importantUrgent,
      colorClass: "border-rose-300 text-rose-700 bg-rose-50/50 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400",
      activeClass: "bg-rose-100 border-rose-500 ring-2 ring-rose-500/30 dark:bg-rose-950/60 dark:border-rose-500",
    },
    {
      value: "important-not-urgent",
      label: t.importantNotUrgent,
      colorClass: "border-amber-300 text-amber-700 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-400",
      activeClass: "bg-amber-100 border-amber-500 ring-2 ring-amber-500/30 dark:bg-amber-950/60 dark:border-amber-500",
    },
    {
      value: "urgent-not-important",
      label: t.urgentNotImportant,
      colorClass: "border-sky-300 text-sky-700 bg-sky-50/50 dark:bg-sky-950/20 dark:border-sky-900/40 dark:text-sky-400",
      activeClass: "bg-sky-100 border-sky-500 ring-2 ring-sky-500/30 dark:bg-sky-950/60 dark:border-sky-500",
    },
    {
      value: "not-important-not-urgent",
      label: t.notImportantNotUrgent,
      colorClass: "border-slate-300 text-slate-700 bg-slate-50/50 dark:bg-slate-800/40 dark:border-slate-700/40 dark:text-slate-400",
      activeClass: "bg-slate-200 border-slate-500 ring-2 ring-slate-500/30 dark:bg-slate-700 dark:border-slate-500",
    },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal Content */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-2xl p-5 sm:p-7 max-h-[90vh] overflow-y-auto z-10 transition-colors duration-300"
        >
          
          {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            {task?.id ? t.editTask : t.addTask}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Completion Status (Only when editing) */}
          {task?.id && (
            <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              <input
                type="checkbox"
                id="modal-is-completed"
                checked={isCompleted}
                onChange={(e) => setIsCompleted(e.target.checked)}
                className="w-5 h-5 text-violet-600 border-slate-300 dark:border-slate-700 rounded focus:ring-violet-500 cursor-pointer"
              />
              <label
                htmlFor="modal-is-completed"
                className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 cursor-pointer select-none"
              >
                {lang === "ar" ? "حدد هذه المهمة كمكتملة" : "Mark this task as completed"}
              </label>
            </div>
          )}

          {/* Task Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              {t.taskName} <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.taskNamePlaceholder}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
            />
          </div>

          {/* Hour & Duration Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Hour select */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-violet-500" />
                <span>{t.hourLabel}</span>
              </label>
              <select
                value={hour}
                onChange={(e) => setHour(parseInt(e.target.value))}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
              >
                {hoursArray.map((h) => (
                  <option key={h} value={h}>
                    {formatHourLabel(h)}
                  </option>
                ))}
              </select>
            </div>

            {/* Duration slider/number */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-violet-500" />
                <span>{t.durationLabel}</span>
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full accent-violet-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300 w-10 text-center shrink-0">
                  {duration} {t.hoursSuffix}
                </span>
              </div>
            </div>
          </div>

          {/* Eisenhower Priority Buttons */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-1">
              <LayoutGrid className="w-3.5 h-3.5 text-violet-500" />
              <span>{lang === "ar" ? "أولوية المهمة (مصفوفة أيزنهاور)" : "Task Priority (Eisenhower Matrix)"}</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {priorityOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPriority(opt.value)}
                  className={`px-4 py-3.5 text-start text-xs font-bold rounded-2xl border transition-all duration-200 flex items-center justify-between cursor-pointer ${opt.colorClass} ${
                    priority === opt.value ? opt.activeClass : "opacity-80 hover:opacity-100"
                  }`}
                >
                  <span>{opt.label}</span>
                  {priority === opt.value && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Recurrence Option */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-1">
              <Repeat className="w-3.5 h-3.5 text-violet-500" />
              <span>{t.recurrenceLabel}</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["none", "daily", "weekly"] as Recurrence[]).map((rec) => {
                const recLabels: Record<Recurrence, string> = {
                  none: t.recurrenceNone,
                  daily: t.recurrenceDaily,
                  weekly: t.recurrenceWeekly,
                };
                return (
                  <button
                    key={rec}
                    type="button"
                    onClick={() => setRecurrence(rec)}
                    className={`px-3 py-2 text-xs font-bold rounded-xl border text-center transition-all cursor-pointer ${
                      recurrence === rec
                        ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-100 dark:shadow-none"
                        : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {recLabels[rec]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-violet-500" />
              <span>{t.notesLabel}</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              rows={3}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-5 mt-6">
            {task?.id && onDelete ? (
              isDeleting ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDelete(task.id!)}
                    className="px-4 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white transition-all flex items-center gap-2 text-xs font-bold cursor-pointer shadow-sm shadow-rose-500/20"
                  >
                    <span>{lang === "ar" ? "تأكيد الحذف" : "Confirm Delete"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsDeleting(false)}
                    className="px-3 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all text-xs font-bold cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsDeleting(true)}
                  className="px-4 py-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 transition-all flex items-center gap-2 text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{t.delete}</span>
                </button>
              )
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all text-xs font-bold cursor-pointer"
              >
                {t.cancel}
              </button>

              <button
                type="submit"
                className="px-5 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-bold transition-all shadow-md shadow-violet-100 dark:shadow-none text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{t.save}</span>
              </button>
            </div>
          </div>
        </form>

      </motion.div>
      </div>
    </AnimatePresence>
  );
};
