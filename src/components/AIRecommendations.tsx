import React from "react";
import { Suggestion } from "../types";
import { Sparkles, Plus, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AIRecommendationsProps {
  suggestions: Suggestion[];
  onAddSuggestion: (suggestion: Suggestion) => void;
}

export const AIRecommendations: React.FC<AIRecommendationsProps> = ({
  suggestions,
  onAddSuggestion,
}) => {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="bg-natural-bg dark:bg-slate-900/40 border border-natural-border dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-all duration-300">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4 text-natural-primary dark:text-natural-primary animate-pulse" />
        <h3 className="text-sm font-bold text-natural-text dark:text-slate-200">
          💡 이런 업무도 필요할 것 같아요 (AI 추천)
        </h3>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence initial={false}>
          {suggestions.map((sug, idx) => {
            const isAdded = sug.added;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className={`flex flex-col justify-between p-4 rounded-xl border transition-all duration-200 ${
                  isAdded
                    ? "bg-natural-sidebar/30 dark:bg-slate-900/40 border-natural-border/50 dark:border-slate-800 opacity-60"
                    : "bg-white dark:bg-slate-900 border-natural-border dark:border-slate-800 hover:border-natural-primary dark:hover:border-slate-700 hover:shadow-sm"
                }`}
              >
                <div className="mb-3">
                  <h4
                    className={`text-sm font-bold leading-snug ${
                      isAdded
                        ? "text-natural-muted dark:text-slate-500 line-through"
                        : "text-natural-text dark:text-slate-200"
                    }`}
                  >
                    {sug.title}
                  </h4>
                  <p className="text-xs text-natural-muted dark:text-slate-400 mt-1.5 leading-relaxed font-medium">
                    {sug.reason}
                  </p>
                </div>

                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] font-bold text-natural-primary dark:text-natural-primary uppercase tracking-widest">
                    AI suggestion
                  </span>

                  {isAdded ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-green-700 dark:text-emerald-400 bg-green-50 dark:bg-emerald-950/30 px-2.5 py-1 rounded-lg">
                      <Check className="w-3.5 h-3.5" />
                      추가됨
                    </span>
                  ) : (
                    <button
                      onClick={() => onAddSuggestion(sug)}
                      className="flex items-center gap-1 text-xs font-bold text-natural-primary dark:text-slate-300 hover:text-white bg-natural-sidebar hover:bg-natural-primary dark:bg-slate-800 dark:hover:bg-natural-primary hover:dark:text-white px-3 py-1.5 rounded-lg border border-natural-border dark:border-slate-700 hover:border-natural-primary transition-all duration-200 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      내 리스트에 추가
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
