"use client";

import { Bot, FileText, Moon, Sun } from "lucide-react";

type TopHeaderProps = {
  isOnline: boolean;
  isDark: boolean;
  onExportMarkdown: () => void;
  onNewSearch: () => void;
  onToggleTheme: () => void;
};

export function TopHeader({
  isOnline,
  isDark,
  onExportMarkdown,
  onNewSearch,
  onToggleTheme,
}: TopHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-700 dark:bg-slate-900 sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
          <Bot className="h-5 w-5" />
        </div>
        <h2 className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
          Enterprise Software Intelligence Agent
        </h2>
        <div
          className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:flex ${
            isOnline
              ? "border-green-100 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-400"
              : "border-amber-100 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-400"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isOnline ? "animate-pulse bg-green-500" : "bg-amber-500"
            }`}
          />
          {isOnline ? "ONLINE" : "SETUP REQUIRED"}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onExportMarkdown}
          className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 sm:flex"
        >
          <FileText className="h-3.5 w-3.5" />
          Markdown Export
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onNewSearch}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
        >
          New Search
        </button>
      </div>
    </header>
  );
}
