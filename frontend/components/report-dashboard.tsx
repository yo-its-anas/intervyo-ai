"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Target,
  AlertCircle,
  CheckCircle,
  Award,
  Clock,
  Zap,
} from "lucide-react";
import { ConfidenceMeter } from "@/components/confidence-meter";
import { AnimatedCounter } from "@/components/animated-score";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { ReportSummary, KeyMetrics } from "@/lib/types";

interface ReportDashboardProps {
  summary: ReportSummary;
  className?: string;
}

const hireReadinessConfig = {
  strong_hire: {
    label: "Strong Hire",
    description: "Exceptional candidate - recommend immediate offer",
    color: "text-success",
    bgColor: "bg-success/10 border-success/30",
    icon: Award,
  },
  hire: {
    label: "Hire",
    description: "Good candidate - meets expectations",
    color: "text-primary-400",
    bgColor: "bg-primary-500/10 border-primary-500/30",
    icon: CheckCircle,
  },
  maybe: {
    label: "Maybe",
    description: "Borderline - consider additional evaluation",
    color: "text-warning",
    bgColor: "bg-warning/10 border-warning/30",
    icon: AlertCircle,
  },
  no_hire: {
    label: "Not Ready",
    description: "Needs significant improvement",
    color: "text-error",
    bgColor: "bg-error/10 border-error/30",
    icon: TrendingDown,
  },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function ReportDashboard({ summary, className }: ReportDashboardProps) {
  const hireConfig = hireReadinessConfig[summary.hireReadiness];
  const HireIcon = hireConfig.icon;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn("space-y-8", className)}
    >
      {/* Top row - Overall score and hire readiness */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Overall Score Card */}
        <motion.div variants={itemVariants} className="glass-card p-8">
          <h3 className="text-lg font-semibold text-white/60 mb-6 text-center">
            Overall Performance Score
          </h3>
          <ConfidenceMeter score={summary.overallScore} size="xl" showLabel />
        </motion.div>

        {/* Hire Readiness Card */}
        <motion.div
          variants={itemVariants}
          className={cn("glass-card p-8 border", hireConfig.bgColor)}
        >
          <h3 className="text-lg font-semibold text-white/60 mb-6 text-center">
            Hire Readiness
          </h3>
          <div className="flex flex-col items-center">
            <div
              className={cn(
                "w-20 h-20 rounded-2xl flex items-center justify-center mb-4",
                hireConfig.bgColor
              )}
            >
              <HireIcon className={cn("w-10 h-10", hireConfig.color)} />
            </div>
            <p className={cn("text-2xl font-bold", hireConfig.color)}>
              {hireConfig.label}
            </p>
            <p className="text-sm text-white/50 mt-2 text-center">
              {hireConfig.description}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Key Metrics Row */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-6">Key Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <MetricCard
            icon={Clock}
            label="Avg. Speaking Pace"
            value={summary.keyMetrics.averageWPM}
            suffix=" WPM"
            status={
              summary.keyMetrics.averageWPM >= 120 &&
              summary.keyMetrics.averageWPM <= 160
                ? "good"
                : "warning"
            }
          />
          <MetricCard
            icon={AlertCircle}
            label="Filler Rate"
            value={summary.keyMetrics.averageFillerRate}
            suffix="/min"
            decimals={1}
            status={summary.keyMetrics.averageFillerRate < 3 ? "good" : "warning"}
          />
          <MetricCard
            icon={Target}
            label="STAR Compliance"
            value={summary.keyMetrics.starComplianceRate}
            suffix="%"
            status={summary.keyMetrics.starComplianceRate >= 70 ? "good" : "warning"}
          />
          <MetricCard
            icon={Zap}
            label="Avg. Confidence"
            value={summary.keyMetrics.averageConfidence}
            suffix="%"
            status={summary.keyMetrics.averageConfidence >= 70 ? "good" : "warning"}
          />
        </div>
      </motion.div>

      {/* Strengths and Weaknesses */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Strengths */}
        <motion.div variants={itemVariants} className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-success" />
            <h3 className="text-lg font-semibold text-white">Strengths</h3>
          </div>
          <ul className="space-y-3">
            {summary.strengths.map((strength, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-start gap-3 p-3 rounded-lg bg-success/5 border border-success/10"
              >
                <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                <span className="text-sm text-white/80">{strength}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {/* Weaknesses */}
        <motion.div variants={itemVariants} className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="w-5 h-5 text-warning" />
            <h3 className="text-lg font-semibold text-white">Areas to Improve</h3>
          </div>
          <ul className="space-y-3">
            {summary.weaknesses.map((weakness, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-start gap-3 p-3 rounded-lg bg-warning/5 border border-warning/10"
              >
                <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                <span className="text-sm text-white/80">{weakness}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Improvement Plan */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6">
          <Target className="w-5 h-5 text-primary-400" />
          <h3 className="text-lg font-semibold text-white">Improvement Plan</h3>
        </div>
        <div className="space-y-4">
          {summary.improvementPlan.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="p-4 rounded-xl bg-white/5 border border-white/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-white">{item.area}</span>
                    <Badge
                      variant={
                        item.priority === "high"
                          ? "destructive"
                          : item.priority === "medium"
                          ? "warning"
                          : "secondary"
                      }
                      className="text-xs"
                    >
                      {item.priority} priority
                    </Badge>
                  </div>
                  <p className="text-sm text-white/60">{item.action}</p>
                  {item.resources && item.resources.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {item.resources.map((resource, j) => (
                        <span
                          key={j}
                          className="text-xs text-primary-300 bg-primary-500/10 px-2 py-1 rounded"
                        >
                          {resource}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

interface MetricCardProps {
  icon: React.ElementType;
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  status?: "good" | "warning" | "error";
}

function MetricCard({
  icon: Icon,
  label,
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
  status = "good",
}: MetricCardProps) {
  const statusColors = {
    good: "text-success",
    warning: "text-warning",
    error: "text-error",
  };

  return (
    <div className="text-center">
      <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-3">
        <Icon className="w-6 h-6 text-white/60" />
      </div>
      <p className={cn("text-2xl font-bold", statusColors[status])}>
        {prefix}
        <AnimatedCounter from={0} to={value} duration={1.5} />
        {decimals > 0 ? "." + "0".repeat(decimals) : ""}
        {suffix}
      </p>
      <p className="text-sm text-white/50 mt-1">{label}</p>
    </div>
  );
}
