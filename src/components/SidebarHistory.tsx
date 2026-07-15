import React from "react";
import { FolderOpen, Trash2, Calendar, ClipboardCheck } from "lucide-react";
import { Project } from "../types";
import { calculateDDay } from "../utils";
import { motion, AnimatePresence } from "motion/react";

interface SidebarHistoryProps {
  projects: Project[];
  activeProjectId: string;
  onSelectProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
}

export const SidebarHistory: React.FC<SidebarHistoryProps> = ({
  projects,
  activeProjectId,
  onSelectProject,
  onDeleteProject,
}) => {
  return (
    <div className="w-full md:w-80 border-r flex flex-col h-full bg-natural-sidebar dark:bg-slate-950 border-natural-border dark:border-slate-800">
      {/* Title */}
      <div className="px-5 py-4 border-b border-natural-border dark:border-slate-800 bg-natural-sidebar/50 dark:bg-slate-900/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-natural-primary" />
          <h2 className="text-[10px] uppercase tracking-widest text-natural-muted dark:text-slate-400 font-bold">
            프로젝트 기록 ({projects.length})
          </h2>
        </div>
      </div>

      {/* Project list container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <AnimatePresence initial={false}>
          {projects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 px-4 text-center"
            >
              <ClipboardCheck className="w-8 h-8 mx-auto mb-2 text-natural-placeholder dark:text-slate-700" />
              <p className="text-xs text-natural-muted dark:text-slate-500 font-medium">
                프로젝트가 아직 없습니다.<br />위 입력창에서 시작해보세요!
              </p>
            </motion.div>
          ) : (
            projects.map((project) => {
              const isActive = project.id === activeProjectId;
              const totalTasks = project.tasks.length;
              const doneTasks = project.tasks.filter((t) => t.status === "done").length;
              const dDayStr = calculateDDay(project.targetDate);

              return (
                <motion.div
                  key={project.id}
                  layoutId={`project-card-${project.id}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={`group relative flex flex-col gap-1.5 p-3.5 rounded-xl cursor-pointer border transition-all duration-200 ${
                    isActive
                      ? "bg-white dark:bg-slate-800 border-natural-border dark:border-slate-700 shadow-sm"
                      : "bg-transparent border-transparent hover:bg-white/40 dark:hover:bg-slate-900/50 hover:border-natural-border dark:hover:border-slate-800"
                  }`}
                  onClick={() => onSelectProject(project.id)}
                >
                  {/* Delete Button (visible on hover) */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteProject(project.id);
                    }}
                    className="absolute top-3.5 right-3.5 opacity-0 group-hover:opacity-100 p-1.5 text-natural-placeholder hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 hover:bg-natural-sidebar dark:hover:bg-slate-700 rounded-lg transition-all duration-200"
                    title="프로젝트 삭제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Project Title */}
                  <h3
                    className={`text-sm font-bold truncate pr-6 ${
                      isActive
                        ? "text-natural-primary dark:text-indigo-400"
                        : "text-natural-secondary dark:text-slate-300"
                    }`}
                  >
                    {project.title || "제목 없는 프로젝트"}
                  </h3>

                  {/* Metadata line */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-natural-muted dark:text-slate-500">
                    {/* D-Day badge */}
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-natural-muted" />
                      {dDayStr}
                    </span>
                    <span>•</span>
                    {/* Progress fraction */}
                    <span>
                      진행도: {doneTasks}/{totalTasks}
                    </span>
                  </div>

                  {/* Visual mini progress bar */}
                  <div className="w-full bg-natural-sidebar dark:bg-slate-900 h-1.5 rounded-full overflow-hidden mt-1">
                    <div
                      className="bg-natural-primary dark:bg-natural-primary h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
