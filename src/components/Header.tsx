import React from "react";
import { Sparkles, Moon, Sun, Plus, Search } from "lucide-react";

interface HeaderProps {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  onNewProject: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  isDarkMode,
  setIsDarkMode,
  onNewProject,
  searchQuery,
  setSearchQuery,
}) => {
  return (
    <header className="border-b transition-colors duration-300 flex flex-col md:flex-row items-center justify-between gap-4 px-6 py-4 bg-natural-bg dark:bg-slate-950 border-natural-border dark:border-slate-800">
      {/* Brand Logo */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-natural-primary dark:bg-natural-primary rounded-xl text-white shadow-sm flex items-center justify-center">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-serif font-bold italic tracking-tight text-natural-text dark:text-slate-100">
            AI Smart Checklist
          </h1>
          <p className="text-[11px] uppercase tracking-wider text-natural-muted dark:text-slate-500 font-bold">
            Natural Language Task Extractor
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative w-full md:max-w-md">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-natural-muted dark:text-slate-500">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          placeholder="태스크나 프로젝트 검색..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 text-sm rounded-full border border-natural-border dark:border-slate-800 bg-natural-sidebar dark:bg-slate-900 text-natural-text dark:text-slate-100 placeholder-natural-placeholder dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-natural-primary dark:focus:ring-natural-primary transition-all duration-200"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-end">
        {/* Dark Mode Toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2.5 rounded-xl border border-natural-border dark:border-slate-800 hover:bg-natural-sidebar dark:hover:bg-slate-800 text-natural-secondary dark:text-slate-300 transition-all duration-200 cursor-pointer"
          title={isDarkMode ? "라이트 모드로 전환" : "다크 모드로 전환"}
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-natural-primary" />}
        </button>

        {/* New Project Button */}
        <button
          onClick={onNewProject}
          className="flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl text-white bg-natural-primary hover:bg-natural-primary-hover dark:bg-natural-primary dark:hover:bg-natural-primary-hover transition-all duration-200 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          새 프로젝트
        </button>
      </div>
    </header>
  );
};
