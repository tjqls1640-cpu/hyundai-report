import React, { useState } from "react";
import { Project, Task, TaskPriority, TaskStatus } from "../types";
import { generateId } from "../utils";
import {
  CheckCircle2,
  Circle,
  Clock,
  Archive,
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  Calendar,
  AlertCircle,
  Check,
  Edit2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ChecklistProps {
  project: Project;
  onUpdateProject: (updated: Project) => void;
  searchQuery: string;
}

const PRIORITY_OPTS: TaskPriority[] = ["High", "Medium", "Low"];
const STATUS_OPTS: { value: TaskStatus; label: string; color: string }[] = [
  { value: "todo", label: "진행 전", color: "bg-natural-sidebar text-natural-secondary border border-natural-border/60" },
  { value: "in_progress", label: "진행 중", color: "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-100/60" },
  { value: "done", label: "완료됨", color: "bg-green-50 dark:bg-emerald-950/20 text-green-700 dark:text-emerald-400 border border-green-100/60" },
  { value: "backlog", label: "보류됨", color: "bg-[#F4F1ED] dark:bg-slate-900/40 text-natural-muted dark:text-slate-500 border border-[#E6E2DE]/60" },
];

export const Checklist: React.FC<ChecklistProps> = ({ project, onUpdateProject, searchQuery }) => {
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>("Medium");
  const [newTaskDeadline, setNewTaskDeadline] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState("");

  // Handler: Update Project Title
  const handleTitleChange = (newTitle: string) => {
    onUpdateProject({ ...project, title: newTitle });
  };

  // Handler: Update Project Target Date
  const handleDateChange = (newDate: string) => {
    onUpdateProject({ ...project, targetDate: newDate });
  };

  // Handler: Add Custom Task Inline
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newOrder = project.tasks.length > 0 ? Math.max(...project.tasks.map((t) => t.order)) + 1 : 1;
    const newTask: Task = {
      id: generateId(),
      title: newTaskTitle.trim(),
      status: "todo",
      priority: newTaskPriority,
      deadline: newTaskDeadline ? newTaskDeadline : undefined,
      order: newOrder,
    };

    onUpdateProject({
      ...project,
      tasks: [...project.tasks, newTask],
    });
    setNewTaskTitle("");
    setNewTaskPriority("Medium");
    setNewTaskDeadline("");
  };

  // Handler: Toggle Task Status (todo <-> done)
  const handleToggleTask = (task: Task) => {
    const updatedTasks = project.tasks.map((t) => {
      if (t.id === task.id) {
        return {
          ...t,
          status: t.status === "done" ? ("todo" as TaskStatus) : ("done" as TaskStatus),
        };
      }
      return t;
    });
    onUpdateProject({ ...project, tasks: updatedTasks });
  };

  // Handler: Update individual task property
  const handleUpdateTaskProperty = (taskId: string, updates: Partial<Task>) => {
    const updatedTasks = project.tasks.map((t) => {
      if (t.id === taskId) {
        return { ...t, ...updates };
      }
      return t;
    });
    onUpdateProject({ ...project, tasks: updatedTasks });
  };

  // Handler: Delete Task
  const handleDeleteTask = (taskId: string) => {
    const updatedTasks = project.tasks.filter((t) => t.id !== taskId);
    onUpdateProject({ ...project, tasks: updatedTasks });
  };

  // Handlers: Reorder Tasks
  const handleMoveTask = (index: number, direction: "up" | "down") => {
    const currentTasks = [...project.tasks].sort((a, b) => a.order - b.order);
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= currentTasks.length) return;

    // Swap order values
    const tempOrder = currentTasks[index].order;
    currentTasks[index].order = currentTasks[targetIndex].order;
    currentTasks[targetIndex].order = tempOrder;

    onUpdateProject({ ...project, tasks: currentTasks });
  };

  // Save edit title
  const handleSaveTaskTitle = (taskId: string) => {
    if (editingTaskTitle.trim()) {
      handleUpdateTaskProperty(taskId, { title: editingTaskTitle.trim() });
    }
    setEditingTaskId(null);
  };

  // Filter & Search tasks
  const sortedTasks = [...project.tasks].sort((a, b) => a.order - b.order);
  const filteredTasks = sortedTasks.filter((t) => {
    const matchesFilter = filter === "all" || t.status === filter;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="bg-white dark:bg-slate-900 border border-natural-border dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-all duration-300">
      
      {/* 1. Project Info Headers (Inline Editable) */}
      <div className="flex flex-col gap-4 pb-5 border-b border-natural-border/50 dark:border-slate-800/60 mb-5">
        <div className="w-full">
          <input
            type="text"
            value={project.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="프로젝트 제목을 입력하세요..."
            className="w-full text-xl md:text-2xl font-serif font-medium italic text-natural-text dark:text-slate-100 bg-transparent border-b border-transparent hover:border-natural-border focus:border-natural-primary focus:outline-none pb-1 transition-all duration-200"
          />
        </div>

        {/* Inputted thoughts */}
        {project.originalPrompt && (
          <div className="p-3 bg-natural-sidebar/40 dark:bg-slate-950/40 border border-natural-border/40 dark:border-slate-800 rounded-xl text-xs text-natural-secondary dark:text-slate-400 font-medium leading-relaxed w-full">
            <span className="font-bold text-natural-primary dark:text-natural-primary block mb-1">💡 입력했던 생각:</span>
            <p className="whitespace-pre-wrap">{project.originalPrompt}</p>
          </div>
        )}
      </div>

      {/* 2. Filter Status Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-5 bg-natural-sidebar dark:bg-slate-950 p-1 rounded-xl border border-natural-border dark:border-slate-800">
        <button
          onClick={() => setFilter("all")}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
            filter === "all"
              ? "bg-white dark:bg-slate-800 text-natural-primary dark:text-natural-primary shadow-sm"
              : "text-natural-secondary hover:text-natural-text dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          전체 ({project.tasks.length})
        </button>
        {STATUS_OPTS.map((opt) => {
          const count = project.tasks.filter((t) => t.status === opt.value).length;
          return (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                filter === opt.value
                  ? "bg-white dark:bg-slate-800 text-natural-primary dark:text-natural-primary shadow-sm"
                  : "text-natural-secondary hover:text-natural-text dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {opt.label} ({count})
            </button>
          );
        })}
      </div>

      {/* 3. Task List Container */}
      <div className="space-y-2 min-h-[200px]">
        <AnimatePresence initial={false}>
          {filteredTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-16 text-center text-slate-400 dark:text-slate-600"
            >
              <AlertCircle className="w-10 h-10 mx-auto mb-3 stroke-1 text-slate-300 dark:text-slate-700" />
              <p className="text-sm font-medium">조건에 맞는 업무가 없습니다.</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                직접 아래의 폼에서 추가해보세요!
              </p>
            </motion.div>
          ) : (
            filteredTasks.map((task, index) => {
              const isEditing = editingTaskId === task.id;
              const isCompleted = task.status === "done";

              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.2 }}
                  className={`group flex items-center justify-between p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                    isCompleted
                      ? "bg-natural-sidebar/30 dark:bg-slate-900/10 border-natural-border/50 dark:border-slate-800/40"
                      : "bg-white dark:bg-slate-900 border-natural-border dark:border-slate-800 hover:border-natural-primary dark:hover:border-natural-primary"
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0 pr-4">
                    {/* Checkbox Trigger */}
                    <button
                      onClick={() => handleToggleTask(task)}
                      className="cursor-pointer shrink-0 transition-colors"
                    >
                      {isCompleted ? (
                        <div className="w-5 h-5 bg-natural-primary dark:bg-natural-primary border-2 border-natural-primary rounded flex items-center justify-center text-white">
                          <Check className="w-3.5 h-3.5 text-white" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 border-2 border-natural-placeholder rounded flex items-center justify-center hover:border-natural-primary transition-colors" />
                      )}
                    </button>

                    {/* Task Title (Text or Edit Input) */}
                    {isEditing ? (
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={editingTaskTitle}
                          onChange={(e) => setEditingTaskTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveTaskTitle(task.id);
                            if (e.key === "Escape") setEditingTaskId(null);
                          }}
                          className="flex-1 px-2 py-1 text-sm rounded border border-natural-primary bg-natural-sidebar dark:bg-slate-950 text-natural-text dark:text-slate-100 focus:outline-none"
                          autoFocus
                        />
                        <button
                          onClick={() => handleSaveTaskTitle(task.id)}
                          className="p-1 text-green-600 dark:text-emerald-400 hover:bg-natural-sidebar dark:hover:bg-slate-800 rounded cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <span
                        onClick={() => {
                          setEditingTaskId(task.id);
                          setEditingTaskTitle(task.title);
                        }}
                        className={`text-sm font-bold cursor-pointer break-words flex-1 leading-relaxed ${
                          isCompleted
                            ? "line-through text-natural-muted dark:text-slate-600"
                            : "text-natural-text dark:text-slate-200 hover:text-natural-primary dark:hover:text-natural-primary"
                        }`}
                        title="클릭하여 태스크 제목 편집"
                      >
                        {task.title}
                      </span>
                    )}
                  </div>

                  {/* Right interactive items (Deadline, Priority, Status, Move order, Trash) */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    
                    {/* Task Deadline Picker */}
                    {(() => {
                      const isOverdue = task.deadline && task.status !== "done" && new Date(task.deadline).getTime() < new Date().setHours(0,0,0,0);
                      const deadlineBg = isOverdue
                        ? "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400"
                        : "bg-natural-sidebar/60 dark:bg-slate-950 border-natural-border/40 dark:border-slate-800 text-natural-secondary dark:text-slate-300";

                      return (
                        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border transition-colors ${deadlineBg}`}>
                          <Calendar className="w-3 h-3 text-current" />
                          <input
                            type="date"
                            value={task.deadline || ""}
                            onChange={(e) =>
                              handleUpdateTaskProperty(task.id, { deadline: e.target.value || undefined })
                            }
                            className="text-[10px] font-bold bg-transparent border-none p-0 focus:outline-none cursor-pointer w-24 text-center text-current [color-scheme:light] dark:[color-scheme:dark]"
                            title={isOverdue ? "마감기한 지남!" : "업무 마감기한 설정"}
                          />
                        </div>
                      );
                    })()}

                    {/* Priority Selector Badge */}
                    <select
                      value={task.priority}
                      onChange={(e) =>
                        handleUpdateTaskProperty(task.id, { priority: e.target.value as TaskPriority })
                      }
                      className={`text-[10px] font-bold uppercase tracking-wider border rounded px-2.5 py-1 bg-transparent focus:outline-none cursor-pointer transition-colors ${
                        task.priority === "High"
                          ? "border-red-100 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400"
                          : task.priority === "Medium"
                          ? "border-[#E6E2DE] bg-[#F4F1ED] dark:bg-slate-800 text-natural-secondary dark:text-slate-300"
                          : "border-blue-100 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400"
                      }`}
                    >
                      {PRIORITY_OPTS.map((pri) => (
                        <option key={pri} value={pri} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                          {pri}
                        </option>
                      ))}
                    </select>

                    {/* Status Cycler Badge */}
                    <select
                      value={task.status}
                      onChange={(e) =>
                        handleUpdateTaskProperty(task.id, { status: e.target.value as TaskStatus })
                      }
                      className={`text-[10px] font-bold rounded-lg px-2 py-1 bg-transparent border border-slate-200 dark:border-slate-800 focus:outline-none cursor-pointer text-slate-600 dark:text-slate-400`}
                    >
                      {STATUS_OPTS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    {/* Move Up/Down Controls (Only when filter is 'all') */}
                    {filter === "all" && (
                      <div className="flex flex-col sm:flex-row gap-0.5">
                        <button
                          onClick={() => handleMoveTask(index, "up")}
                          disabled={index === 0}
                          className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-20 disabled:pointer-events-none"
                          title="위로 이동"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveTask(index, "down")}
                          disabled={index === filteredTasks.length - 1}
                          className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-20 disabled:pointer-events-none"
                          title="아래로 이동"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Delete Task */}
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      title="태스크 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* 4. Inline Create Task Form */}
      <form onSubmit={handleAddTask} className="mt-5 pt-5 border-t border-natural-border/50 dark:border-slate-800/60 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <input
            type="text"
            placeholder="새로운 수동 업무 직접 추가..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-natural-border dark:border-slate-800 bg-natural-sidebar dark:bg-slate-950 text-natural-text dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-natural-primary focus:border-natural-primary transition-all duration-200"
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap gap-2 w-full sm:w-auto shrink-0 justify-end">
          {/* Optional Task Deadline */}
          <div className="flex items-center gap-1.5 rounded-xl border border-natural-border dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-natural-secondary dark:text-slate-400 focus-within:ring-1 focus-within:ring-natural-primary">
            <Calendar className="w-3.5 h-3.5 text-natural-primary" />
            <input
              type="date"
              value={newTaskDeadline}
              onChange={(e) => setNewTaskDeadline(e.target.value)}
              className="text-xs font-bold bg-transparent border-none p-0 focus:outline-none cursor-pointer w-28 text-center text-natural-secondary dark:text-slate-300 [color-scheme:light] dark:[color-scheme:dark]"
              title="마감기한 설정 (선택)"
            />
          </div>

          {/* Priority selector */}
          <select
            value={newTaskPriority}
            onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
            className="text-xs font-bold rounded-xl border border-natural-border dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-natural-secondary dark:text-slate-400 focus:outline-none cursor-pointer"
          >
            <option value="High">우선순위: 상 (High)</option>
            <option value="Medium">우선순위: 중 (Medium)</option>
            <option value="Low">우선순위: 하 (Low)</option>
          </select>

          {/* Submit */}
          <button
            type="submit"
            className="flex items-center justify-center gap-1 px-5 py-2.5 text-xs font-bold rounded-xl text-white bg-natural-primary hover:bg-natural-primary-hover dark:bg-natural-primary dark:hover:bg-natural-primary-hover transition-all duration-200 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>업무 추가</span>
          </button>
        </div>
      </form>
    </div>
  );
};
