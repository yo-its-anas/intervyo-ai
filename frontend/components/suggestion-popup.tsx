"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Lightbulb, AlertTriangle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type SuggestionType = "tip" | "warning" | "success" | "ai";

interface SuggestionPopupProps {
  message: string;
  type?: SuggestionType;
  isVisible: boolean;
  onClose?: () => void;
  className?: string;
  position?: "top" | "bottom" | "left" | "right";
}

const typeConfig = {
  tip: {
    icon: Lightbulb,
    borderColor: "border-l-primary-500",
    bgColor: "bg-primary-500/10",
    iconColor: "text-primary-400",
    iconBg: "bg-primary-500/20",
  },
  warning: {
    icon: AlertTriangle,
    borderColor: "border-l-warning",
    bgColor: "bg-warning/10",
    iconColor: "text-warning",
    iconBg: "bg-warning/20",
  },
  success: {
    icon: CheckCircle,
    borderColor: "border-l-success",
    bgColor: "bg-success/10",
    iconColor: "text-success",
    iconBg: "bg-success/20",
  },
  ai: {
    icon: Sparkles,
    borderColor: "border-l-accent-cyan",
    bgColor: "bg-accent-cyan/10",
    iconColor: "text-accent-cyan",
    iconBg: "bg-accent-cyan/20",
  },
};

const positionVariants = {
  top: {
    initial: { opacity: 0, y: 20, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 20, scale: 0.95 },
  },
  bottom: {
    initial: { opacity: 0, y: -20, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -20, scale: 0.95 },
  },
  left: {
    initial: { opacity: 0, x: 20, scale: 0.95 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: 20, scale: 0.95 },
  },
  right: {
    initial: { opacity: 0, x: -20, scale: 0.95 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: -20, scale: 0.95 },
  },
};

export function SuggestionPopup({
  message,
  type = "ai",
  isVisible,
  onClose,
  className,
  position = "bottom",
}: SuggestionPopupProps) {
  const config = typeConfig[type];
  const variants = positionVariants[position];
  const Icon = config.icon;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={variants.initial}
          animate={variants.animate}
          exit={variants.exit}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className={cn(
            "glass-card p-4 border-l-2 max-w-sm",
            config.borderColor,
            config.bgColor,
            className
          )}
        >
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                config.iconBg
              )}
            >
              <Icon className={cn("w-4 h-4", config.iconColor)} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white mb-1">
                {type === "ai" ? "AI Suggestion" : type === "tip" ? "Tip" : type === "warning" ? "Warning" : "Great!"}
              </p>
              <p className="text-xs text-white/60 leading-relaxed">{message}</p>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="p-1 rounded-md hover:bg-white/10 transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4 text-white/40" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
