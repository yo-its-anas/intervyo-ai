"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ConfidenceMeterProps {
  score: number;
  size?: "sm" | "md" | "lg" | "xl";
  showLabel?: boolean;
  label?: string;
  className?: string;
  animated?: boolean;
}

const sizeConfig = {
  sm: { dimension: 80, strokeWidth: 6, fontSize: "text-lg", radius: 32 },
  md: { dimension: 120, strokeWidth: 8, fontSize: "text-2xl", radius: 48 },
  lg: { dimension: 160, strokeWidth: 10, fontSize: "text-3xl", radius: 65 },
  xl: { dimension: 200, strokeWidth: 12, fontSize: "text-4xl", radius: 82 },
};

function getScoreColor(score: number): string {
  if (score >= 80) return "url(#gradient-success)";
  if (score >= 60) return "url(#gradient-primary)";
  if (score >= 40) return "url(#gradient-warning)";
  return "url(#gradient-error)";
}

function getScoreLabel(score: number): string {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Strong";
  if (score >= 55) return "Good";
  if (score >= 40) return "Fair";
  return "Needs Work";
}

export function ConfidenceMeter({
  score,
  size = "md",
  showLabel = true,
  label,
  className,
  animated = true,
}: ConfidenceMeterProps) {
  const config = sizeConfig[size];
  const circumference = 2 * Math.PI * config.radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className="relative" style={{ width: config.dimension, height: config.dimension }}>
        <svg
          className="transform -rotate-90"
          width={config.dimension}
          height={config.dimension}
        >
          {/* Gradient definitions */}
          <defs>
            <linearGradient id="gradient-success" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
            <linearGradient id="gradient-primary" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
            <linearGradient id="gradient-warning" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
            <linearGradient id="gradient-error" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>

          {/* Background track */}
          <circle
            cx={config.dimension / 2}
            cy={config.dimension / 2}
            r={config.radius}
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth={config.strokeWidth}
            fill="none"
          />

          {/* Progress arc */}
          <motion.circle
            cx={config.dimension / 2}
            cy={config.dimension / 2}
            r={config.radius}
            stroke={getScoreColor(score)}
            strokeWidth={config.strokeWidth}
            fill="none"
            strokeLinecap="round"
            initial={animated ? { strokeDashoffset: circumference } : undefined}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>

        {/* Center score */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={animated ? { opacity: 0, scale: 0.5 } : undefined}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className={cn("font-bold text-white", config.fontSize)}
          >
            {score}
          </motion.span>
          {size !== "sm" && (
            <motion.span
              initial={animated ? { opacity: 0 } : undefined}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-xs text-white/50"
            >
              / 100
            </motion.span>
          )}
        </div>
      </div>

      {showLabel && (
        <motion.div
          initial={animated ? { opacity: 0, y: 10 } : undefined}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-center"
        >
          <p className="text-sm font-semibold text-white">
            {label || getScoreLabel(score)}
          </p>
        </motion.div>
      )}
    </div>
  );
}
