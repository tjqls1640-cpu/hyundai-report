import React, { useState, useEffect, useRef } from "react";
import { Sparkles, CornerDownLeft, Loader2, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface MainInputProps {
  onAnalyze: (inputText: string) => Promise<void>;
  isLoading: boolean;
  activeProjectPrompt?: string;
}

const TEMPLATES = [
  {
    label: "⛺ 다음주 캠핑 준비",
    text: "다음주 주말까지 강원도 캠핑 가기 위해 텐트, 침낭, 취사도구 챙기고 마트에서 삼겹살이랑 맥주 장보기",
  },
  {
    label: "💻 개발 기획 & 배포",
    text: "내일 오전 10시까지 신규 기능 배포 완료하기. 피드백 수집, 버그 핫픽스, 최종 배포 스크립트 실행 포함.",
  },
  {
    label: "📑 보고서 완성",
    text: "금요일까지 상반기 실적 분석 보고서 완료하기. 자료조사, 엑셀 그래프 도출, PPT 초안 및 오타 검토 포함.",
  },
  {
    label: "🛫 해외 여행 패킹",
    text: "다음주 수요일 도쿄 여행 출국 전까지 여권 챙기고, 환전하고, 돼지코 변환 플러그랑 가벼운 아우터 패킹하기.",
  },
];

const LOADING_STEPS = [
  "자연어 분석기를 구동하고 있습니다...",
  "텍스트에서 프로젝트 제목과 키워드를 감지하는 중...",
  "마감일을 파악하여 D-Day 일정을 산출하고 있습니다...",
  "핵심 액션 아이템 리스트를 계층화하는 중...",
  "추가로 도움이 될 AI 맞춤 업무 제안을 구성하는 중...",
];

export const MainInput: React.FC<MainInputProps> = ({ onAnalyze, isLoading, activeProjectPrompt = "" }) => {
  const [text, setText] = useState("");
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Synchronize input text when the active project prompt changes
  useEffect(() => {
    setText(activeProjectPrompt);
  }, [activeProjectPrompt]);

  // Rotate loading steps while processing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingStepIndex(0);
      interval = setInterval(() => {
        setLoadingStepIndex((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 2500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLoading]);

  // Submit on Cmd+Enter or Ctrl+Enter
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (!text.trim() || isLoading) return;
    onAnalyze(text);
  };

  const handleTemplateClick = (templateText: string) => {
    if (isLoading) return;
    setText(templateText);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div className="relative">
      {/* Floating natural tone label badge */}
      <div className="absolute -top-3 left-6 px-2 bg-natural-bg dark:bg-slate-950 text-[10px] font-bold uppercase tracking-widest text-natural-primary z-10">
        Natural Language Input
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-natural-border dark:border-slate-800 p-6 focus-within:ring-2 focus-within:ring-natural-primary/20 transition-all duration-300">
        {/* Input area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          rows={3}
          placeholder="Next Friday, organize a camping trip for 4. Need to reserve campsite, pack gear, and buy groceries. Mention hiking route map as well."
          className="w-full h-24 border-none focus:ring-0 text-base md:text-lg text-natural-text dark:text-slate-100 placeholder-natural-placeholder dark:placeholder-slate-600 focus:outline-none resize-none"
        />

        {/* Shortcuts indicator and Action button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-natural-border/50 dark:border-slate-800/50 mt-2">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-natural-muted dark:text-slate-500">
            <Info className="w-3.5 h-3.5 text-natural-primary" />
            <span>분석 시작 단축키:</span>
            <kbd className="px-1.5 py-0.5 rounded bg-natural-sidebar dark:bg-slate-800 border border-natural-border dark:border-slate-700 text-natural-secondary dark:text-slate-400 text-[10px]">
              Ctrl
            </kbd>
            <span>+</span>
            <kbd className="px-1.5 py-0.5 rounded bg-natural-sidebar dark:bg-slate-800 border border-natural-border dark:border-slate-700 text-natural-secondary dark:text-slate-400 text-[10px]">
              Enter
            </kbd>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!text.trim() || isLoading}
            className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-200 cursor-pointer ${
              !text.trim() || isLoading
                ? "bg-natural-sidebar dark:bg-slate-800 text-natural-placeholder dark:text-slate-600 cursor-not-allowed border border-natural-border dark:border-slate-700"
                : "bg-natural-primary hover:bg-natural-primary-hover text-white shadow-sm"
            }`}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>AI 분석 실행</span>
          </button>
        </div>

        {/* Quick template chips */}
        <div className="mt-5 pt-4 border-t border-dashed border-natural-border/80 dark:border-slate-800">
          <p className="text-[10px] font-bold text-natural-muted dark:text-slate-500 mb-2.5 uppercase tracking-widest">
            빠른 시범 입력 칩
          </p>
          <div className="flex flex-wrap gap-2">
            {TEMPLATES.map((tpl, idx) => (
              <button
                key={idx}
                onClick={() => handleTemplateClick(tpl.text)}
                disabled={isLoading}
                className="text-xs bg-natural-sidebar dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-950 border border-natural-border dark:border-slate-800 hover:border-natural-primary dark:hover:border-natural-primary text-natural-secondary dark:text-slate-300 hover:text-natural-primary dark:hover:text-natural-primary px-3 py-1.5 rounded-xl transition-all duration-200 cursor-pointer text-left"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading overlay with reassurance steps */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 p-4 rounded-xl bg-natural-sidebar/50 dark:bg-slate-800/40 border border-natural-border/60 dark:border-indigo-950/20 flex gap-3.5 items-center justify-start text-natural-secondary dark:text-slate-300"
            >
              <div className="relative">
                <Loader2 className="w-6 h-6 text-natural-primary dark:text-natural-primary animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-natural-primary dark:bg-natural-primary rounded-full animate-ping" />
                </div>
              </div>
              <div className="flex-1">
                <h4 className="text-xs font-bold text-natural-text dark:text-slate-200">
                  AI 분석기가 구동 중입니다
                </h4>
                <motion.p
                  key={loadingStepIndex}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 5 }}
                  className="text-xs text-natural-muted dark:text-slate-400 mt-0.5"
                >
                  {LOADING_STEPS[loadingStepIndex]}
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
