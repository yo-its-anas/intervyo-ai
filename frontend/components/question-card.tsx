"use client";

import { motion } from "framer-motion";
import { Lightbulb, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { InterviewQuestion } from "@/lib/types";

interface QuestionCardProps {
  question: InterviewQuestion;
  currentIndex: number;
  totalQuestions: number;
  onPrevious?: () => void;
  onNext?: () => void;
  showNavigation?: boolean;
  className?: string;
}

const difficultyColors = {
  easy: "bg-success/20 text-success border-success/30",
  medium: "bg-warning/20 text-warning border-warning/30",
  hard: "bg-error/20 text-error border-error/30",
};

export function QuestionCard({
  question,
  currentIndex,
  totalQuestions,
  onPrevious,
  onNext,
  showNavigation = true,
  className,
}: QuestionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("glass-card p-6 md:p-8", className)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-sm text-white/50">
            Question {currentIndex + 1} of {totalQuestions}
          </span>
          <Badge
            variant="outline"
            className={cn("capitalize", difficultyColors[question.difficulty])}
          >
            {question.difficulty}
          </Badge>
        </div>
        <Badge variant="secondary">{question.category}</Badge>
      </div>

      {/* Progress dots */}
      <div className="flex items-center gap-2 mb-6">
        {Array.from({ length: totalQuestions }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              i === currentIndex
                ? "w-8 bg-gradient-to-r from-primary-500 to-accent-purple"
                : i < currentIndex
                ? "w-4 bg-success"
                : "w-4 bg-white/20"
            )}
          />
        ))}
      </div>

      {/* Question */}
      <motion.h2
        key={question.id}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-xl md:text-2xl font-semibold text-white leading-relaxed mb-6"
      >
        {question.question}
      </motion.h2>

      {/* Tips */}
      {question.tips && question.tips.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-xl bg-primary-500/10 border border-primary-500/20"
        >
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-primary-300 mb-2">
                Tips for answering:
              </p>
              <ul className="space-y-1">
                {question.tips.map((tip, i) => (
                  <li key={i} className="text-sm text-white/60 flex items-start gap-2">
                    <span className="text-primary-400">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      {/* Navigation */}
      {showNavigation && (
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/10">
          <Button
            variant="ghost"
            onClick={onPrevious}
            disabled={currentIndex === 0}
            className="text-white/60"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
          <Button
            variant="ghost"
            onClick={onNext}
            disabled={currentIndex === totalQuestions - 1}
            className="text-white/60"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}
    </motion.div>
  );
}
