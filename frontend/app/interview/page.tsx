"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { RoleSelection } from "@/components/role-selection";
import { QuestionCard } from "@/components/question-card";
import { AudioRecorder } from "@/components/audio-recorder";
import { ConfidenceMeter } from "@/components/confidence-meter";
import { STARBreakdown } from "@/components/star-breakdown";
import { SuggestionPopup } from "@/components/suggestion-popup";
import { api, transcribeAudio, analyzeTranscript } from "@/lib/api";
import type {
  InterviewRole,
  ExperienceLevel,
  InterviewQuestion,
  AnalysisResult,
} from "@/lib/types";

type InterviewStep = "setup" | "interview" | "analyzing" | "review";

export default function InterviewPage() {
  const router = useRouter();

  // Setup state
  const [selectedRole, setSelectedRole] = useState<InterviewRole | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<ExperienceLevel | null>(null);

  // Interview state
  const [step, setStep] = useState<InterviewStep>("setup");
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [recordings, setRecordings] = useState<Blob[]>([]);
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [suggestionMessage, setSuggestionMessage] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");

  const startInterview = async () => {
    if (!selectedRole || !selectedLevel) return;

    setIsLoading(true);
    setError(null);
    try {
      const response = await api.generateQuestions({
        role: selectedRole,
        experienceLevel: selectedLevel,
        questionCount: 5,
      });

      if (response.success && response.data) {
        setQuestions(response.data);
        setStep("interview");
      } else {
        setError(response.error || "Failed to generate questions");
      }
    } catch (err) {
      console.error("Failed to generate questions:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to connect to server";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecordingStart = useCallback(() => {
    setLiveTranscript("");
  }, []);

  const handleRecordingComplete = useCallback(
    async (blob: Blob, duration: number) => {
      setRecordings((prev) => [...prev, blob]);
      setStep("analyzing");
      setIsAnalyzing(true);
      setError(null);

      try {
        // Transcribe audio
        const transcribeResponse = await transcribeAudio(blob);

        if (!transcribeResponse.success || !transcribeResponse.data) {
          setError(transcribeResponse.error || "Transcription failed");
          setStep("interview");
          setIsAnalyzing(false);
          return;
        }

        // Analyze transcription
        console.log("Transcript being sent:", transcribeResponse.data.text);
        const analyzeResponse = await analyzeTranscript(
          transcribeResponse.data.text,
          questions[currentQuestionIndex].id,
          duration
        );

        if (!analyzeResponse.success || !analyzeResponse.data) {
          setError(analyzeResponse.error || "Analysis failed");
          setStep("interview");
          setIsAnalyzing(false);
          return;
        }

        setCurrentAnalysis(analyzeResponse.data);
        setAnalyses((prev) => [...prev, analyzeResponse.data!]);
        setStep("review");

        // Show AI suggestion after analysis
        if (analyzeResponse.data.starAnalysis?.feedback) {
          setTimeout(() => {
            setSuggestionMessage(analyzeResponse.data!.starAnalysis.feedback);
            setShowSuggestion(true);
          }, 1500);
        }
      } catch (err) {
        console.error("Analysis failed:", err);
        const errorMessage = err instanceof Error ? err.message : "Analysis failed. Please try again.";
        setError(errorMessage);
        setStep("interview");
      } finally {
        setIsAnalyzing(false);
      }
    },
    [currentQuestionIndex, questions]
  );

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setCurrentAnalysis(null);
      setStep("interview");
      setShowSuggestion(false);
      setError(null);
      setLiveTranscript("");
    } else {
      // All questions completed, navigate to report
      sessionStorage.setItem(
        "interviewData",
        JSON.stringify({
          config: { role: selectedRole, experienceLevel: selectedLevel, questionCount: questions.length },
          questions,
          analyses,
        })
      );
      router.push("/report");
    }
  };

  const handleRetry = () => {
    setRecordings((prev) => prev.slice(0, -1));
    setAnalyses((prev) => prev.slice(0, -1));
    setCurrentAnalysis(null);
    setStep("interview");
    setShowSuggestion(false);
    setError(null);
    setLiveTranscript("");
  };

  const handleTranscriptUpdate = useCallback((transcript: string) => {
    setLiveTranscript(transcript);
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="container mx-auto max-w-6xl px-4 pt-24 pb-16">
        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => {
              if (step === "setup") {
                router.push("/");
              } else if (step === "interview") {
                setStep("setup");
                setQuestions([]);
                setCurrentQuestionIndex(0);
                setError(null);
              }
            }}
            className="text-white/60"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {step === "setup" ? "Back to Home" : "Back to Setup"}
          </Button>
        </motion.div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-400">
              {typeof error === "string" ? error : "An error occurred"}
            </span>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {/* Setup Step */}
          {step === "setup" && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-3xl mx-auto"
            >
              <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  Configure Your Interview
                </h1>
                <p className="text-lg text-white/60">
                  Select your target role and experience level to get personalized questions
                </p>
              </div>

              <div className="glass-card p-6 md:p-8">
                <RoleSelection
                  selectedRole={selectedRole}
                  selectedLevel={selectedLevel}
                  onRoleSelect={setSelectedRole}
                  onLevelSelect={setSelectedLevel}
                />

                <div className="mt-10 flex justify-center">
                  <Button
                    variant="glow"
                    size="xl"
                    onClick={startInterview}
                    disabled={!selectedRole || !selectedLevel || isLoading}
                    className="min-w-[240px]"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Generating Questions...
                      </>
                    ) : (
                      <>
                        Start Interview
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Interview Step */}
          {step === "interview" && questions.length > 0 && (
            <motion.div
              key="interview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid lg:grid-cols-2 gap-8"
            >
              {/* Question Card */}
              <div>
                <QuestionCard
                  question={questions[currentQuestionIndex]}
                  currentIndex={currentQuestionIndex}
                  totalQuestions={questions.length}
                  showNavigation={false}
                />
              </div>

              {/* Recording Area */}
              <div className="glass-card p-6 md:p-8 flex flex-col items-center justify-center">
                <h3 className="text-lg font-semibold text-white mb-6">
                  Record Your Answer
                </h3>
                <AudioRecorder
                  onRecordingComplete={handleRecordingComplete}
                  onRecordingStart={handleRecordingStart}
                  onTranscriptUpdate={handleTranscriptUpdate}
                  maxDuration={180}
                />
                {/* Live Transcript */}
                {liveTranscript && (
                  <div className="mt-6 w-full max-h-32 overflow-y-auto p-4 rounded-lg bg-white/5 border border-white/10">
                    <p className="text-xs text-white/40 mb-1">Live Transcript</p>
                    <p className="text-sm text-white/80">{liveTranscript}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Analyzing Step */}
          {step === "analyzing" && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center min-h-[400px]"
            >
              <div className="glass-card p-12 text-center">
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <div className="absolute inset-0 rounded-full border-4 border-primary-500/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-500 animate-spin" />
                  <div className="absolute inset-4 rounded-full bg-primary-500/10 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Analyzing Your Response
                </h2>
                <p className="text-white/60 max-w-md">
                  Our AI is transcribing your answer and evaluating structure,
                  confidence, and clarity...
                </p>
              </div>
            </motion.div>
          )}

          {/* Review Step */}
          {step === "review" && currentAnalysis && (
            <motion.div
              key="review"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Question reference */}
              <div className="glass-card p-6">
                <p className="text-sm text-white/50 mb-2">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </p>
                <p className="text-lg text-white">
                  {questions[currentQuestionIndex].question}
                </p>
              </div>

              {/* Analysis grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Confidence Score */}
                <div className="glass-card p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Overall Confidence
                  </h3>
                  <ConfidenceMeter
                    score={currentAnalysis.confidenceAnalysis.overallScore}
                    size="lg"
                  />
                </div>

                {/* Speech Metrics */}
                <div className="glass-card p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Speech Metrics
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-white/60">Words per Minute</span>
                      <span className="text-xl font-bold text-white">
                        {currentAnalysis.speechMetrics.wordsPerMinute}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/60">Filler Words</span>
                      <span className="text-xl font-bold text-warning">
                        {currentAnalysis.fillerAnalysis.totalFillers}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/60">Clean Speech</span>
                      <span className="text-xl font-bold text-success">
                        {currentAnalysis.fillerAnalysis.cleanSpeechPercentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Filler Words Breakdown */}
                <div className="glass-card p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Filler Words Detected
                  </h3>
                  <div className="space-y-2">
                    {currentAnalysis.fillerAnalysis.fillerWords.map((filler) => (
                      <div
                        key={filler.word}
                        className="flex justify-between items-center p-2 rounded-lg bg-white/5"
                      >
                        <span className="text-white/80 capitalize">
                          "{filler.word}"
                        </span>
                        <span className="text-warning font-semibold">
                          x{filler.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* STAR Breakdown - Only render when analysis exists */}
              {currentAnalysis?.starAnalysis && (
                <div className="glass-card p-6">
                  <STARBreakdown
                    analysis={currentAnalysis.starAnalysis}
                    isLoading={isAnalyzing}
                  />
                </div>
              )}

              {/* AI Suggestion */}
              <div className="relative">
                <SuggestionPopup
                  message={suggestionMessage}
                  type="ai"
                  isVisible={showSuggestion}
                  onClose={() => setShowSuggestion(false)}
                  className="absolute right-0 top-0"
                />
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Button variant="outline" size="lg" onClick={handleRetry}>
                  Retry Question
                </Button>
                <Button variant="glow" size="lg" onClick={handleNextQuestion}>
                  {currentQuestionIndex < questions.length - 1 ? (
                    <>
                      Next Question
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  ) : (
                    <>
                      View Final Report
                      <CheckCircle className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
