import React from "react";
import { Project } from "../types";
import { calculateProgress, calculateDDay } from "../utils";
import { Activity, Circle, CheckSquare, Clock, Archive, Calendar } from "lucide-react";
import { motion } from "motion/react";

interface StatsPanelProps {
  project: Project;
  onUpdateProject: (updated: Project) => void;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ project, onUpdateProject }) => {
  const percent = calculateProgress(project.tasks);
  const dDayStr = calculateDDay(project.targetDate);

  // Status breakdown
  const todoCount = project.tasks.filter((t) => t.status === "todo").length;
  const inProgressCount = project.tasks.filter((t) => t.status === "in_progress").length;
  const doneCount = project.tasks.filter((t) => t.status === "done").length;
  const backlogCount = project.tasks.filter((t) => t.status === "backlog").length;
  const totalCount = project.tasks.length;

  // SVG parameters
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="w-full md:w-80 border-l flex flex-col h-full bg-natural-sidebar dark:bg-slate-950 border-natural-border dark:border-slate-800 p-6 space-y-6">
      
      {/* SECTION 1: CIRCULAR PROGRESS CHART */}
      <div className="bg-white dark:bg-slate-900 border border-natural-border dark:border-slate-800 rounded-2xl p-5 flex flex-col items-center justify-center text-center shadow-sm">
        <h3 className="text-[10px] font-bold text-natural-muted dark:text-slate-500 uppercase tracking-widest mb-4">
          프로젝트 전체 진행도
        </h3>

        <div className="relative w-36 h-36 flex items-center justify-center">
          {/* SVG ring */}
          <svg className="w-full h-full transform -rotate-90">
            {/* Background ring */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              className="stroke-natural-sidebar dark:stroke-slate-800"
              strokeWidth="11"
              fill="transparent"
            />
            {/* Dynamic indicator ring */}
            <motion.circle
              cx="72"
              cy="72"
              r={radius}
              className="stroke-natural-primary dark:stroke-natural-primary"
              strokeWidth="11"
              fill="transparent"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              strokeLinecap="round"
            />
          </svg>

          {/* Centered progress text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-serif font-bold text-natural-text dark:text-slate-100">
              {percent}%
            </span>
            <span className="text-[10px] font-bold text-natural-muted dark:text-slate-500 uppercase tracking-wider mt-0.5">
              완료됨
            </span>
          </div>
        </div>

        <p className="text-xs text-natural-muted dark:text-slate-400 mt-4 leading-relaxed font-medium">
          총 <strong>{totalCount}개</strong>의 업무 중 <strong className="text-natural-primary dark:text-natural-primary">{doneCount}개</strong> 완료
        </p>
      </div>

      {/* SECTION 2: D-DAY TIMELINE (PROJECT DEADLINE) */}
      <div className="bg-white dark:bg-slate-900 border border-natural-border dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-[10px] font-bold text-natural-muted dark:text-slate-500 uppercase tracking-widest mb-3.5">
          프로젝트 최종 마감일정
        </h3>

        <div className="flex items-center gap-4">
          {/* D-Day badge icon */}
          <div
            className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center text-white font-bold text-xs shadow-sm transition-all duration-300 shrink-0 ${
              !project.targetDate
                ? "bg-natural-sidebar dark:bg-slate-800 text-natural-muted dark:text-slate-500 border border-natural-border"
                : dDayStr.includes("지연")
                ? "bg-red-500"
                : dDayStr.includes("오늘") || dDayStr.includes("D-Day")
                ? "bg-amber-500"
                : "bg-natural-primary dark:bg-natural-primary"
            }`}
          >
            <span>{project.targetDate ? dDayStr.split(" ")[0] : "-"}</span>
          </div>

          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold text-natural-muted uppercase tracking-wider block mb-1">
              마감일 지정 / 변경
            </span>
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-natural-border dark:border-slate-850 bg-natural-sidebar/40 dark:bg-slate-950 focus-within:ring-1 focus-within:ring-natural-primary">
              <Calendar className="w-3.5 h-3.5 text-natural-primary shrink-0" />
              <input
                type="date"
                value={project.targetDate || ""}
                onChange={(e) => onUpdateProject({ ...project, targetDate: e.target.value })}
                className="text-xs font-bold bg-transparent border-none p-0 focus:outline-none cursor-pointer w-full text-natural-secondary dark:text-slate-300 [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: STATUS STATISTICS COUNTERS */}
      <div className="bg-white dark:bg-slate-900 border border-natural-border dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
        <h3 className="text-[10px] font-bold text-natural-muted dark:text-slate-500 uppercase tracking-widest mb-2">
          상태별 업무 현황
        </h3>

        {/* Breakdown Items */}
        <div className="space-y-2.5 text-xs font-semibold">
          {/* 1. Todo */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-natural-sidebar/60 dark:bg-slate-950 border border-natural-border/40 dark:border-slate-800">
            <div className="flex items-center gap-2 text-natural-secondary dark:text-slate-400">
              <Circle className="w-3.5 h-3.5 text-natural-muted" />
              <span>진행 전 (Todo)</span>
            </div>
            <span className="bg-white dark:bg-slate-800 border border-natural-border/50 dark:border-slate-700 text-natural-text dark:text-slate-300 px-2.5 py-0.5 rounded-md shadow-sm">
              {todoCount}
            </span>
          </div>

          {/* 2. In Progress */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/10 border border-amber-100/50 dark:border-amber-950/20">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-400">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>진행 중 (In Progress)</span>
            </div>
            <span className="bg-white dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-2.5 py-0.5 rounded-md border border-amber-100/50">
              {inProgressCount}
            </span>
          </div>

          {/* 3. Completed */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-green-50/60 dark:bg-emerald-950/10 border border-green-100/50 dark:border-emerald-950/20">
            <div className="flex items-center gap-2 text-green-800 dark:text-emerald-400">
              <CheckSquare className="w-3.5 h-3.5 text-green-700" />
              <span>완료됨 (Completed)</span>
            </div>
            <span className="bg-white dark:bg-emerald-900/30 text-green-700 dark:text-emerald-300 px-2.5 py-0.5 rounded-md border border-green-100/50">
              {doneCount}
            </span>
          </div>

          {/* 4. Backlog */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F4F1ED]/60 dark:bg-slate-900/40 border border-[#E6E2DE]/50 dark:border-slate-800/40">
            <div className="flex items-center gap-2 text-natural-secondary dark:text-slate-400">
              <Archive className="w-3.5 h-3.5 text-natural-muted" />
              <span>보류됨 (Backlog)</span>
            </div>
            <span className="bg-white dark:bg-slate-800 text-natural-text dark:text-slate-300 px-2.5 py-0.5 rounded-md border border-[#E6E2DE]/40">
              {backlogCount}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
