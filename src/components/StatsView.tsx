import React, { useMemo } from 'react';
import { Task, UserSettings, translations } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
  PieChart, Pie, Legend
} from 'recharts';
import { motion } from 'motion/react';
import { CheckCircle2, CircleDashed, CalendarDays, TrendingUp } from 'lucide-react';

interface StatsViewProps {
  tasks: Task[];
  settings: UserSettings;
}

export const StatsView: React.FC<StatsViewProps> = ({ tasks, settings }) => {
  const lang = settings.language;
  const t = translations[lang];

  const { completionStats, priorityStats, daysStats } = useMemo(() => {
    // 1. Completion stats
    const total = tasks.length;
    const completed = tasks.filter(t => t.isCompleted).length;
    const pending = total - completed;

    // 2. Priority Stats (for Pie Chart)
    const pCount: Record<string, number> = {
      'important-urgent': 0,
      'important-not-urgent': 0,
      'urgent-not-important': 0,
      'not-important-not-urgent': 0
    };
    tasks.forEach(t => pCount[t.priority]++);
    
    const priorityStats = [
      { name: t.importantUrgent, value: pCount['important-urgent'], color: '#ef4444' }, // red
      { name: t.importantNotUrgent, value: pCount['important-not-urgent'], color: '#eab308' }, // yellow
      { name: t.urgentNotImportant, value: pCount['urgent-not-important'], color: '#3b82f6' }, // blue
      { name: t.notImportantNotUrgent, value: pCount['not-important-not-urgent'], color: '#94a3b8' }, // gray
    ].filter(s => s.value > 0);

    // 3. Real 7-day trend based on tasks data
    const daysStats = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dayNamesAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const dayNamesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const startOfDay = d.getTime();
      const endOfDay = startOfDay + 24 * 60 * 60 * 1000 - 1;

      const dayName = lang === 'ar' ? dayNamesAr[d.getDay()] : dayNamesEn[d.getDay()];

      let createdCount = 0;
      let completedCount = 0;

      tasks.forEach(t => {
        const createdTime = t.createdAt ? new Date(t.createdAt).getTime() : 0;
        if (createdTime >= startOfDay && createdTime <= endOfDay) {
          createdCount++;
        }
        
        if (t.isCompleted) {
          // Fallback to createdAt if updatedAt is missing
          const updatedTime = t.updatedAt ? new Date(t.updatedAt).getTime() : createdTime;
          if (updatedTime >= startOfDay && updatedTime <= endOfDay) {
            completedCount++;
          }
        }
      });

      daysStats.push({ name: dayName, tasks: createdCount, completed: completedCount });
    }

    return {
      completionStats: { total, completed, pending },
      priorityStats,
      daysStats
    };
  }, [tasks, t, lang]);

  const percentComplete = completionStats.total > 0 
    ? Math.round((completionStats.completed / completionStats.total) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      
      {/* Top overview cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Total Tasks */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {lang === 'ar' ? 'إجمالي المهام' : 'Total Tasks'}
            </p>
            <p className="text-3xl font-bold text-slate-800 dark:text-white mt-1">
              {completionStats.total}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-violet-600 dark:text-violet-400">
            <CalendarDays className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Completed */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {lang === 'ar' ? 'المهام المنجزة' : 'Completed Tasks'}
            </p>
            <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {completionStats.completed}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Completion Rate */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {lang === 'ar' ? 'معدل الإنجاز' : 'Completion Rate'}
            </p>
            <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
              {percentComplete}%
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <TrendingUp className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Trend Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
          className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm"
        >
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">
            {lang === 'ar' ? 'أداء الأسبوع' : 'Weekly Performance'}
          </h3>
          <div className="h-[300px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daysStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={settings.isDarkMode ? '#334155' : '#e2e8f0'} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: settings.isDarkMode ? '#94a3b8' : '#64748b', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: settings.isDarkMode ? '#94a3b8' : '#64748b', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: settings.isDarkMode ? '#1e293b' : '#f1f5f9' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: settings.isDarkMode ? '#0f172a' : '#ffffff', color: settings.isDarkMode ? '#f8fafc' : '#0f172a' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px', color: settings.isDarkMode ? '#94a3b8' : '#64748b' }} />
                <Bar dataKey="tasks" name={lang === 'ar' ? 'المهام المضافة' : 'Added Tasks'} fill={settings.isDarkMode ? '#3b82f6' : '#60a5fa'} radius={[4, 4, 4, 4]} barSize={20} />
                <Bar dataKey="completed" name={lang === 'ar' ? 'المهام المنجزة' : 'Completed Tasks'} fill="#10b981" radius={[4, 4, 4, 4]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Priority Breakdown Pie Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col"
        >
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">
            {lang === 'ar' ? 'توزيع الأولويات' : 'Priority Breakdown'}
          </h3>
          
          {priorityStats.length > 0 ? (
            <div className="flex-1 min-h-[250px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {priorityStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: settings.isDarkMode ? '#0f172a' : '#ffffff', color: settings.isDarkMode ? '#f8fafc' : '#0f172a' }}
                  />
                  <Legend iconType="circle" layout="vertical" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '11px', marginTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3">
              <CircleDashed className="w-10 h-10 opacity-50" />
              <p className="text-sm font-medium">{t.noTasks}</p>
            </div>
          )}
        </motion.div>

      </div>
    </div>
  );
};
