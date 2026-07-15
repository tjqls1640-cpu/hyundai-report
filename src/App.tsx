import { useState, useEffect } from "react";
import { Project, Task, Suggestion } from "./types";
import { getInitialProject, generateId } from "./utils";
import { Header } from "./components/Header";
import { SidebarHistory } from "./components/SidebarHistory";
import { MainInput } from "./components/MainInput";
import { Checklist } from "./components/Checklist";
import { AIRecommendations } from "./components/AIRecommendations";
import { StatsPanel } from "./components/StatsPanel";
import { AlertTriangle, Sparkles, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // --- 1. State Declarations ---
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>("");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // --- 2. Initial Setup from LocalStorage ---
  useEffect(() => {
    // A. Load projects
    const savedProjects = localStorage.getItem("ai_smart_checklist_projects");
    if (savedProjects) {
      try {
        const parsed = JSON.parse(savedProjects);
        setProjects(parsed);
        
        // B. Load active project ID
        const savedActiveId = localStorage.getItem("ai_smart_checklist_active_id");
        if (savedActiveId && parsed.some((p: Project) => p.id === savedActiveId)) {
          setActiveProjectId(savedActiveId);
        } else if (parsed.length > 0) {
          setActiveProjectId(parsed[0].id);
        }
      } catch (err) {
        console.error("Failed to parse saved projects, resetting to default:", err);
        const welcome = getInitialProject();
        setProjects([welcome]);
        setActiveProjectId(welcome.id);
      }
    } else {
      const welcome = getInitialProject();
      setProjects([welcome]);
      setActiveProjectId(welcome.id);
    }

    // C. Load dark mode settings
    const savedDark = localStorage.getItem("ai_smart_checklist_dark");
    if (savedDark !== null) {
      setIsDarkMode(savedDark === "true");
    }
  }, []);

  // --- 3. Save to LocalStorage on state changes ---
  useEffect(() => {
    if (projects.length > 0) {
      localStorage.setItem("ai_smart_checklist_projects", JSON.stringify(projects));
    } else {
      localStorage.removeItem("ai_smart_checklist_projects");
    }
  }, [projects]);

  useEffect(() => {
    if (activeProjectId) {
      localStorage.setItem("ai_smart_checklist_active_id", activeProjectId);
    } else {
      localStorage.removeItem("ai_smart_checklist_active_id");
    }
  }, [activeProjectId]);

  useEffect(() => {
    localStorage.setItem("ai_smart_checklist_dark", String(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Find currently active project
  const activeProject = projects.find((p) => p.id === activeProjectId);

  // --- 4. Handler: AI Analysis Request ---
  const handleAnalyze = async (inputText: string) => {
    setIsLoading(true);
    setApiError(null);

    try {
      const today = new Date().toISOString().split("T")[0];
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: inputText, today }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "AI 분석에 실패하였습니다. 서버 상태를 다시 확인해주세요.");
      }

      const parsed = await response.json();

      // Transform raw output to conform to schema
      const newTasks: Task[] = (parsed.tasks || []).map((t: any, index: number) => ({
        id: `ai-task-${generateId()}`,
        title: t.title || "명시되지 않은 작업",
        status: "todo",
        priority: t.priority === "High" || t.priority === "Medium" || t.priority === "Low" ? t.priority : "Medium",
        order: index + 1,
      }));

      const newSuggestions: Suggestion[] = (parsed.suggestions || []).map((s: any) => ({
        title: s.title || "추가 제안 업무",
        reason: s.reason || "프로젝트 성공을 위해 권장되는 단계입니다.",
        added: false,
      }));

      const newProject: Project = {
        id: `project-${generateId()}`,
        title: parsed.projectTitle || "새 AI 프로젝트",
        targetDate: parsed.deadline || today,
        tasks: newTasks,
        suggestions: newSuggestions,
        createdAt: new Date().toISOString(),
        originalPrompt: inputText,
      };

      // Add to head of projects
      setProjects((prev) => [newProject, ...prev]);
      setActiveProjectId(newProject.id);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "서버 혹은 네트워크 통신 중 에러가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- 5. Handler: Create Empty New Project ---
  const handleNewProject = () => {
    const today = new Date().toISOString().split("T")[0];
    const newProj: Project = {
      id: `project-${generateId()}`,
      title: "📝 새 프로젝트 계획",
      targetDate: today,
      tasks: [],
      suggestions: [],
      createdAt: new Date().toISOString(),
    };
    setProjects((prev) => [newProj, ...prev]);
    setActiveProjectId(newProj.id);
    setApiError(null);
  };

  // --- 6. Handler: Delete Project ---
  const handleDeleteProject = (id: string) => {
    const remaining = projects.filter((p) => p.id !== id);
    setProjects(remaining);

    // If active project is deleted, reset focus
    if (activeProjectId === id) {
      if (remaining.length > 0) {
        setActiveProjectId(remaining[0].id);
      } else {
        setActiveProjectId("");
      }
    }
  };

  // --- 7. Handler: Select Project ---
  const handleSelectProject = (id: string) => {
    setActiveProjectId(id);
    setApiError(null);
  };

  // --- 8. Handler: Update Active Project ---
  const handleUpdateProject = (updated: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  // --- 9. Handler: Add AI recommendation Suggestion ---
  const handleAddSuggestion = (sug: Suggestion) => {
    if (!activeProject) return;

    // A. Generate task from suggestion
    const maxOrder = activeProject.tasks.length > 0 ? Math.max(...activeProject.tasks.map((t) => t.order)) : 0;
    const newTask: Task = {
      id: `task-${generateId()}`,
      title: sug.title,
      status: "todo",
      priority: "Medium",
      order: maxOrder + 1,
    };

    // B. Mark suggestion as added
    const updatedSuggestions = activeProject.suggestions.map((s) =>
      s.title === sug.title ? { ...s, added: true } : s
    );

    handleUpdateProject({
      ...activeProject,
      tasks: [...activeProject.tasks, newTask],
      suggestions: updatedSuggestions,
    });
  };

  // --- 10. Core Logic: Duplicate Task Prevention / Auto Merger ---
  const findDuplicates = (): string[] => {
    if (!activeProject) return [];
    const titles = activeProject.tasks.map((t) => t.title.trim().toLowerCase());
    return titles.filter((title, index) => titles.indexOf(title) !== index);
  };

  const duplicateTitles = findDuplicates();

  const handleMergeDuplicates = () => {
    if (!activeProject) return;

    const seen = new Set<string>();
    const mergedTasks: Task[] = [];

    // Keep unique title tasks.
    // If a task with the same title is encountered, discard duplicates.
    // However, if one is marked 'done' or 'in_progress', prefer keeping that state.
    const sortedByState = [...activeProject.tasks].sort((a, b) => {
      const score = (s: string) => (s === "done" ? 3 : s === "in_progress" ? 2 : 1);
      return score(b.status) - score(a.status);
    });

    sortedByState.forEach((task) => {
      const normalizedTitle = task.title.trim().toLowerCase();
      if (!seen.has(normalizedTitle)) {
        seen.add(normalizedTitle);
        mergedTasks.push(task);
      }
    });

    // Re-order merged tasks
    const reordered = mergedTasks
      .sort((a, b) => a.order - b.order)
      .map((t, idx) => ({ ...t, order: idx + 1 }));

    handleUpdateProject({
      ...activeProject,
      tasks: reordered,
    });
  };

  return (
    <div className={isDarkMode ? "dark" : ""}>
      <div className="min-h-screen flex flex-col transition-colors duration-300 bg-natural-bg dark:bg-slate-950 text-natural-text dark:text-slate-100 font-sans">
        
        {/* Top Header */}
        <Header
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          onNewProject={handleNewProject}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* Outer Layout container */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden max-w-[1600px] w-full mx-auto">
          
          {/* A. Left History Sidebar */}
          <SidebarHistory
            projects={projects}
            activeProjectId={activeProjectId}
            onSelectProject={handleSelectProject}
            onDeleteProject={handleDeleteProject}
          />

          {/* B. Center Main Workspace Area */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            
            {/* Show API error message banner if occurred */}
            <AnimatePresence>
              {apiError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-400 p-4 rounded-2xl flex items-start gap-3"
                >
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-bold">분석 과정 중 오류가 발생하였습니다.</p>
                    <p className="mt-1 font-medium">{apiError}</p>
                    <p className="mt-1.5 opacity-80">
                      Settings &gt; Secrets 패널에서 <strong>GEMINI_API_KEY</strong>가 바르게 등록되어 있는지 반드시 확인해주세요.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Natural language input block */}
            <MainInput onAnalyze={handleAnalyze} isLoading={isLoading} activeProjectPrompt={activeProject?.originalPrompt} />

            {activeProject ? (
              <>
                {/* Core Duplicate warning merger block */}
                <AnimatePresence>
                  {duplicateTitles.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-400 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="w-5 h-5 shrink-0 text-amber-500 mt-0.5 sm:mt-0" />
                        <div>
                          <p className="text-xs font-bold">중복된 업무 항목이 감지되었습니다!</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            목록 내에 동일한 제목의 할 일들(총 {duplicateTitles.length}종류)이 존재합니다. 중복 업무를 자동으로 병합하시겠습니까?
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleMergeDuplicates}
                        className="text-xs font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/40 hover:bg-amber-200 dark:hover:bg-amber-900/60 px-4 py-2 rounded-xl transition-all duration-200 whitespace-nowrap self-end sm:self-auto cursor-pointer"
                      >
                        중복 업무 자동 병합
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Central active project Checklist list */}
                <Checklist
                  project={activeProject}
                  onUpdateProject={handleUpdateProject}
                  searchQuery={searchQuery}
                />

                {/* Bottom AI Recommendations block */}
                <AIRecommendations
                  suggestions={activeProject.suggestions}
                  onAddSuggestion={handleAddSuggestion}
                />
              </>
            ) : (
              // Empty initial state when no projects are pre-loaded / left
              <div className="py-24 text-center text-natural-muted dark:text-slate-500 bg-white dark:bg-slate-900 rounded-2xl border border-natural-border dark:border-slate-800 p-8 shadow-sm">
                <Sparkles className="w-12 h-12 mx-auto mb-3 text-natural-border dark:text-slate-700 animate-pulse" />
                <h3 className="text-base font-serif font-bold text-natural-text dark:text-slate-300">
                  선택되거나 로드된 프로젝트가 없습니다
                </h3>
                <p className="text-xs text-natural-muted dark:text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
                  새 프로젝트를 만들거나, 위의 지능형 업무 생성기 입력란에 계획을 서술하여 자연어 분석을 시작해 보세요.
                </p>
                <button
                  onClick={handleNewProject}
                  className="mt-5 px-5 py-2.5 text-xs font-bold rounded-xl text-white bg-natural-primary hover:bg-natural-hover dark:bg-natural-primary dark:hover:bg-natural-hover transition-all duration-200 shadow-md shadow-natural-primary/10 cursor-pointer"
                >
                  새 빈 프로젝트 만들기
                </button>
              </div>
            )}
          </main>

          {/* C. Right Sidebar: Statistics Indicators */}
          {activeProject && <StatsPanel project={activeProject} onUpdateProject={handleUpdateProject} />}
        </div>
      </div>
    </div>
  );
}
