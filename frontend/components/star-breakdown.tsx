"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CheckCircle, AlertCircle, XCircle, Loader2 } from "lucide-react";
import type { STARAnalysis, STARComponent } from "@/lib/types";

interface STARBreakdownProps {
  analysis: STARAnalysis | null | undefined;
  className?: string;
  compact?: boolean;
  isLoading?: boolean;
}

const starComponents = [
  { key: "situation", label: "Situation", description: "Set the context" },
  { key: "task", label: "Task", description: "Explain your role" },
  { key: "action", label: "Action", description: "Describe what you did" },
  { key: "result", label: "Result", description: "Share the outcome" },
] as const;

type StarKey = (typeof starComponents)[number]["key"];

function getScoreIcon(detected: boolean | undefined, score: number | undefined) {
  // Safe check - only show icon if we have valid data
  if (detected === undefined || score === undefined) {
    return null;
  }

  if (detected === true && score >= 70) {
    return <CheckCircle className="w-5 h-5 text-success" />;
  }
  if (detected === true && score >= 40) {
    return <AlertCircle className="w-5 h-5 text-warning" />;
  }
  if (detected === true) {
    return <AlertCircle className="w-5 h-5 text-warning" />;
  }
  // Only show red X if explicitly false
  if (detected === false) {
    return <XCircle className="w-5 h-5 text-error" />;
  }

  return null;
}

function getScoreColor(score: number | undefined): string {
  if (score === undefined) return "from-white/20 to-white/10";
  if (score >= 70) return "from-success to-accent-cyan";
  if (score >= 40) return "from-warning to-accent-orange";
  return "from-error to-accent-pink";
}

function getOverallScoreColor(score: number | undefined): string {
  if (score === undefined) return "text-white/40";
  if (score >= 70) return "text-success";
  if (score >= 40) return "text-warning";
  return "text-error";
}

function LoadingState() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">STAR Structure</h3>
        <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-white/40" />
          <span className="text-sm text-white/40">Analyzing...</span>
        </div>
      </div>
      <div className="space-y-3">
        {starComponents.map((component) => (
          <div key={component.key} className="glass-card p-4 animate-pulse">
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-white/10" />
              <div className="flex-1">
                <div className="h-4 bg-white/10 rounded w-24 mb-2" />
                <div className="h-1.5 bg-white/10 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function STARBreakdown({
  analysis,
  className,
  compact = false,
  isLoading = false,
}: STARBreakdownProps) {
  // PART 1: Loading guard - show loading state
  if (isLoading) {
    return <LoadingState />;
  }

  // PART 1: Null guard - don't render until analysis is loaded
  if (!analysis) {
    return null;
  }

  // Safe access to overall score with fallback
  const overallScore = analysis.overallScore ?? 0;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">STAR Structure</h3>
        <div className="flex items-center gap-2">
          <span className="text-sm text-white/60">Overall:</span>
          <span className={cn("text-lg font-bold", getOverallScoreColor(overallScore))}>
            {overallScore}%
          </span>
        </div>
      </div>

      {/* STAR components */}
      <div className="space-y-3">
        {starComponents.map((component, index) => {
          // PART 2: Safe access with optional chaining
          const data: STARComponent | undefined = analysis[component.key as StarKey];

          // Skip rendering if data doesn't exist
          if (!data) {
            return null;
          }

          // PART 2: Safe boolean and number checks
          const detected = data.detected === true;
          const score = typeof data.score === "number" ? data.score : 0;
          const content = data.content ?? "";
          const suggestions = Array.isArray(data.suggestions) ? data.suggestions : [];

          return (
            <motion.div
              key={component.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-4"
            >
              <div className="flex items-start gap-3">
                {/* PART 4: Icon with safe rendering */}
                <div className="flex-shrink-0 mt-0.5">
                  {getScoreIcon(data.detected, score)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div>
                      <span className="font-semibold text-white">
                        {component.label}
                      </span>
                      {!compact && (
                        <span className="text-xs text-white/40 ml-2">
                          {component.description}
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-white/80">
                      {score}%
                    </span>
                  </div>

                  {/* PART 5: Progress bar using score */}
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${score}%` }}
                      transition={{ duration: 0.8, delay: 0.2 + index * 0.1 }}
                      className={cn(
                        "h-full rounded-full bg-gradient-to-r",
                        getScoreColor(score)
                      )}
                    />
                  </div>

                  {/* Feedback */}
                  {!compact && content && (
                    <p className="text-sm text-white/60 line-clamp-2">
                      {content}
                    </p>
                  )}

                  {/* Suggestions */}
                  {!compact && suggestions.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {suggestions.slice(0, 2).map((suggestion, i) => (
                        <p
                          key={i}
                          className="text-xs text-primary-300 flex items-start gap-1"
                        >
                          <span className="text-primary-400">-</span>
                          {suggestion}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Overall feedback */}
      {!compact && analysis.feedback && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="p-4 rounded-xl bg-primary-500/10 border border-primary-500/20"
        >
          <p className="text-sm text-white/80">{analysis.feedback}</p>
        </motion.div>
      )}
    </div>
  );
}
