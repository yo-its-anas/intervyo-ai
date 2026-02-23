"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  RotateCcw,
  Loader2,
  FileText,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ReportDashboard } from "@/components/report-dashboard";
import { STARBreakdown } from "@/components/star-breakdown";
import { ConfidenceMeter } from "@/components/confidence-meter";
import type {
  InterviewConfig,
  InterviewQuestion,
  AnalysisResult,
  ReportSummary,
} from "@/lib/types";

interface InterviewData {
  config: InterviewConfig;
  questions: InterviewQuestion[];
  analyses: AnalysisResult[];
}

export default function ReportPage() {
  const router = useRouter();
  const [interviewData, setInterviewData] = useState<InterviewData | null>(null);
  const [reportSummary, setReportSummary] = useState<ReportSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "details">("overview");

  useEffect(() => {
    const loadData = () => {
      try {
        const storedData = sessionStorage.getItem("interviewData");
        if (storedData) {
          const data: InterviewData = JSON.parse(storedData);
          setInterviewData(data);
          const summary = generateReportSummary(data.analyses);
          setReportSummary(summary);
        }
      } catch (error) {
        console.error("Failed to load interview data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const generateReportSummary = (analyses: AnalysisResult[]): ReportSummary => {
    if (analyses.length === 0) {
      return createDefaultSummary();
    }

    const avgConfidence = analyses.reduce((sum, a) => sum + a.confidenceAnalysis.overallScore, 0) / analyses.length;
    const avgWPM = analyses.reduce((sum, a) => sum + a.speechMetrics.wordsPerMinute, 0) / analyses.length;
    const avgFillerRate = analyses.reduce((sum, a) => sum + a.fillerAnalysis.fillerRate, 0) / analyses.length;
    const avgSTAR = analyses.reduce((sum, a) => sum + a.starAnalysis.overallScore, 0) / analyses.length;

    const overallScore = Math.round(avgConfidence * 0.4 + avgSTAR * 0.35 + (100 - avgFillerRate * 10) * 0.25);

    let hireReadiness: ReportSummary["hireReadiness"];
    if (overallScore >= 85) hireReadiness = "strong_hire";
    else if (overallScore >= 70) hireReadiness = "hire";
    else if (overallScore >= 55) hireReadiness = "maybe";
    else hireReadiness = "no_hire";

    const strengths: string[] = [];
    if (avgWPM >= 120 && avgWPM <= 160) strengths.push("Excellent speaking pace - clear and easy to follow");
    if (avgFillerRate < 2) strengths.push("Minimal filler words - professional delivery");
    if (avgSTAR >= 75) strengths.push("Strong STAR structure - well-organized responses");
    if (avgConfidence >= 75) strengths.push("High confidence level - compelling presence");
    if (strengths.length === 0) strengths.push("Shows potential for improvement");

    const weaknesses: string[] = [];
    if (avgWPM < 100 || avgWPM > 180) weaknesses.push("Speaking pace needs adjustment for clarity");
    if (avgFillerRate >= 4) weaknesses.push("Frequent filler words - practice pausing instead");
    if (avgSTAR < 60) weaknesses.push("STAR structure needs work - be more methodical");
    if (avgConfidence < 60) weaknesses.push("Confidence could be stronger - practice more");
    if (weaknesses.length === 0) weaknesses.push("Minor areas for refinement");

    const improvementPlan: ReportSummary["improvementPlan"] = [];
    if (avgFillerRate >= 3) {
      improvementPlan.push({
        area: "Filler Words",
        priority: avgFillerRate >= 5 ? "high" : "medium",
        action: "Practice pausing instead of using filler words. Record yourself and count fillers.",
        resources: ["Speech Coach App", "Toastmasters"],
      });
    }
    if (avgSTAR < 70) {
      improvementPlan.push({
        area: "STAR Structure",
        priority: avgSTAR < 50 ? "high" : "medium",
        action: "Prepare 5-7 STAR stories covering different competencies. Practice each daily.",
        resources: ["STAR Method Guide", "Example Stories"],
      });
    }
    improvementPlan.push({
      area: "Overall Practice",
      priority: "low",
      action: "Continue practicing with IntervyoAI. Aim for 2-3 mock sessions per week.",
      resources: ["IntervyoAI Practice Mode"],
    });

    return {
      overallScore: Math.min(100, Math.max(0, overallScore)),
      hireReadiness,
      strengths,
      weaknesses,
      improvementPlan,
      keyMetrics: {
        averageWPM: Math.round(avgWPM),
        averageFillerRate: Math.round(avgFillerRate * 10) / 10,
        starComplianceRate: Math.round(avgSTAR),
        averageConfidence: Math.round(avgConfidence),
      },
    };
  };

  const createDefaultSummary = (): ReportSummary => ({
    overallScore: 75,
    hireReadiness: "hire",
    strengths: [
      "Good communication skills demonstrated",
      "Clear and organized thought process",
      "Professional demeanor throughout",
    ],
    weaknesses: [
      "Could include more specific metrics",
      "Practice STAR structure more consistently",
    ],
    improvementPlan: [
      {
        area: "STAR Structure",
        priority: "medium",
        action: "Practice structuring responses using the STAR method",
        resources: ["STAR Guide", "Practice Scenarios"],
      },
    ],
    keyMetrics: {
      averageWPM: 145,
      averageFillerRate: 2.5,
      starComplianceRate: 72,
      averageConfidence: 76,
    },
  });

  const handleDownload = () => {
    if (!reportSummary) return;
    const lines = [
      "IntervyoAI Interview Report",
      "==================================================",
      "",
      "Overall Score: " + reportSummary.overallScore + "/100",
      "Hire Readiness: " + reportSummary.hireReadiness.replace("_", " ").toUpperCase(),
      "",
      "KEY METRICS",
      "------------------------------",
      "Average Speaking Pace: " + reportSummary.keyMetrics.averageWPM + " WPM",
      "Filler Word Rate: " + reportSummary.keyMetrics.averageFillerRate + "/min",
      "STAR Compliance: " + reportSummary.keyMetrics.starComplianceRate + "%",
      "Average Confidence: " + reportSummary.keyMetrics.averageConfidence + "%",
      "",
      "Generated by IntervyoAI",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "intervyo-report.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary-400 animate-spin mx-auto mb-4" />
          <p className="text-white/60">Generating your report...</p>
        </div>
      </div>
    );
  }

  if (!reportSummary) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center glass-card p-12">
          <FileText className="w-16 h-16 text-white/30 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">No Data Found</h2>
          <p className="text-white/60 mb-6">Complete an interview session to see your report.</p>
          <Button variant="glow" onClick={() => router.push("/interview")}>Start Interview</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto max-w-6xl px-4 pt-24 pb-16">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <Button variant="ghost" onClick={() => router.push("/")} className="text-white/60 mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />Back to Home
            </Button>
            <h1 className="text-3xl md:text-4xl font-bold text-white">Your Interview Report</h1>
            <p className="text-white/60 mt-2">
              {interviewData?.config.role.toUpperCase()} • {interviewData?.config.experienceLevel} Level • {interviewData?.questions.length || 0} Questions
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-2" />Download
            </Button>
            <Button variant="glow" size="sm" onClick={() => router.push("/interview")}>
              <RotateCcw className="w-4 h-4 mr-2" />Practice Again
            </Button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2 mb-8">
          <button onClick={() => setActiveTab("overview")} className={activeTab === "overview" ? "px-4 py-2 rounded-lg text-sm font-medium bg-primary-500/20 text-primary-300 border border-primary-500/30" : "px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5"}>Overview</button>
          <button onClick={() => setActiveTab("details")} className={activeTab === "details" ? "px-4 py-2 rounded-lg text-sm font-medium bg-primary-500/20 text-primary-300 border border-primary-500/30" : "px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5"}>Question Details</button>
        </motion.div>

        {activeTab === "overview" ? (
          <ReportDashboard summary={reportSummary} />
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {interviewData?.analyses.map((analysis, index) => (
              <div key={index} className="glass-card p-6">
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div>
                    <Badge variant="secondary" className="mb-2">Question {index + 1}</Badge>
                    <p className="text-lg text-white">{interviewData.questions[index]?.question}</p>
                  </div>
                  <ConfidenceMeter score={analysis.confidenceAnalysis.overallScore} size="sm" showLabel={false} />
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-semibold text-white/60 mb-3">Speech Metrics</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-white/60">Words per Minute</span><span className="text-white font-medium">{analysis.speechMetrics.wordsPerMinute}</span></div>
                      <div className="flex justify-between"><span className="text-white/60">Filler Words</span><span className="text-warning font-medium">{analysis.fillerAnalysis.totalFillers}</span></div>
                      <div className="flex justify-between"><span className="text-white/60">Clean Speech</span><span className="text-success font-medium">{analysis.fillerAnalysis.cleanSpeechPercentage.toFixed(1)}%</span></div>
                    </div>
                  </div>
                  <STARBreakdown analysis={analysis.starAnalysis} compact />
                </div>
              </div>
            ))}
            {(!interviewData?.analyses || interviewData.analyses.length === 0) && (
              <div className="glass-card p-12 text-center">
                <p className="text-white/60">No detailed analysis available. Complete an interview to see question-by-question breakdown.</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
