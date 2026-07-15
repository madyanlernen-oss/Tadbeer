import React from "react";
import { Globe, LogOut, Sun, Moon, CheckCircle } from "lucide-react";
import { UserSession, UserSettings, translations } from "../types";

import { Logo } from "./Logo";

interface HeaderProps {
  session: UserSession | null;
  settings: UserSettings;
  onToggleLanguage: () => void;
  onToggleDarkMode: () => void;
  onLogout: () => void;
  completionRate: number; // 0 to 100
  totalTasks: number;
}

export const Header: React.FC<HeaderProps> = ({
  session,
  settings,
  onToggleLanguage,
  onToggleDarkMode,
  onLogout,
  completionRate,
  totalTasks,
}) => {
  const lang = settings.language;
  const t = translations[lang];

  return (
    <header className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/95 backdrop-blur-md sticky top-0 z-40 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* App Title & Designed By */}
        <div className="flex flex-col items-center sm:items-start text-center sm:text-start">
          <div className="flex items-center gap-3">
            <Logo className="w-11 h-11" dotClassName="animate-pulse" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              {t.appName}
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
            {t.designedBy}
          </p>
        </div>

        {/* Progress Bar & User Controls */}
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-4 w-full sm:w-auto">
          
          {/* Daily Progress Tracker */}
          {session && totalTasks > 0 && (
            <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50 px-3.5 py-1.5 rounded-full border border-slate-100 dark:border-slate-800">
              <div className="relative flex items-center justify-center">
                {/* Progress Circle SVG */}
                <svg className="w-8 h-8 transform -rotate-90">
                  <circle
                    cx="16"
                    cy="16"
                    r="13"
                    className="stroke-slate-200 dark:stroke-slate-700"
                    strokeWidth="3"
                    fill="transparent"
                  />
                  <circle
                    cx="16"
                    cy="16"
                    r="13"
                    className="stroke-violet-600 transition-all duration-500 ease-out"
                    strokeWidth="3"
                    fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 13}`}
                    strokeDashoffset={`${2 * Math.PI * 13 * (1 - completionRate / 100)}`}
                  />
                </svg>
                <span className="absolute text-[10px] font-bold text-slate-700 dark:text-slate-200">
                  {Math.round(completionRate)}%
                </span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 font-semibold flex flex-col">
                <span>{t.progressText}</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {totalTasks} {lang === "ar" ? "مهام مضافة" : "tasks total"}
                </span>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center gap-2">
            
            {/* Language Toggle Button */}
            <button
              onClick={onToggleLanguage}
              id="lang-toggle-btn"
              className="p-2 sm:px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all duration-200 flex items-center gap-1.5 text-xs font-semibold"
              title="Switch Language / تبديل اللغة"
            >
              <Globe className="w-4 h-4 text-violet-500" />
              <span className="hidden sm:inline">
                {lang === "ar" ? "العربية" : lang === "en" ? "English" : "Deutsch"}
              </span>
            </button>

            {/* Dark Mode Toggle Button */}
            <button
              onClick={onToggleDarkMode}
              id="theme-toggle-btn"
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all duration-200"
              title={settings.isDarkMode ? t.lightMode : t.darkMode}
            >
              {settings.isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-500" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>

            {/* Logout Button */}
            {session && (
              <div className="flex items-center gap-2 border-s border-slate-200 dark:border-slate-700 ps-2">
                <span className="hidden md:inline text-xs font-medium text-slate-600 dark:text-slate-300">
                  {session.username}
                </span>
                <button
                  onClick={onLogout}
                  id="logout-btn"
                  className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 transition-all duration-200 flex items-center gap-1"
                  title={t.logout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
