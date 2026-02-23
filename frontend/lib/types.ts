// Role types for interview selection
export type PrimaryRole = "sde" | "pm" | "marketing" | "devops";
export type InterviewRole = PrimaryRole | string;

export type ExperienceLevel = "entry" | "mid" | "senior" | "lead";

// Interview configuration
export interface InterviewConfig {
  role: InterviewRole;
  experienceLevel: ExperienceLevel;
  questionCount: number;
}

// Question structure
export interface InterviewQuestion {
  id: string;
  question: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  tips?: string[];
}

// Transcription result
export interface TranscriptionResult {
  text: string;
  duration: number;
  wordCount: number;
  language: string;
  confidence: number;
}

// Filler word analysis
export interface FillerAnalysis {
  fillerWords: FillerWord[];
  totalFillers: number;
  fillerRate: number; // per minute
  cleanSpeechPercentage: number;
}

export interface FillerWord {
  word: string;
  count: number;
  timestamps?: number[];
}

// Speech metrics
export interface SpeechMetrics {
  wordsPerMinute: number;
  averagePauseDuration: number;
  totalPauses: number;
  speakingTimePercentage: number;
  estimatedConfidence: number;
}

// STAR analysis
export interface STARAnalysis {
  hasStructure: boolean;
  situation: STARComponent;
  task: STARComponent;
  action: STARComponent;
  result: STARComponent;
  overallScore: number;
  feedback: string;
}

export interface STARComponent {
  detected: boolean;
  content: string;
  score: number;
  suggestions: string[];
}

// Confidence analysis
export interface ConfidenceAnalysis {
  overallScore: number;
  clarity: ScoreComponent;
  structure: ScoreComponent;
  persuasiveness: ScoreComponent;
  specificity: ScoreComponent;
  professionalTone: ScoreComponent;
}

export interface ScoreComponent {
  score: number;
  feedback: string;
  highlights: string[];
  improvements: string[];
}

// Complete analysis result
export interface AnalysisResult {
  transcription: TranscriptionResult;
  fillerAnalysis: FillerAnalysis;
  speechMetrics: SpeechMetrics;
  starAnalysis: STARAnalysis;
  confidenceAnalysis: ConfidenceAnalysis;
}

// Final report
export interface FinalReport {
  sessionId: string;
  timestamp: string;
  config: InterviewConfig;
  questions: InterviewQuestion[];
  answers: AnswerAnalysis[];
  summary: ReportSummary;
}

export interface AnswerAnalysis {
  questionId: string;
  analysis: AnalysisResult;
}

export interface ReportSummary {
  overallScore: number;
  hireReadiness: "strong_hire" | "hire" | "maybe" | "no_hire";
  strengths: string[];
  weaknesses: string[];
  improvementPlan: ImprovementItem[];
  keyMetrics: KeyMetrics;
}

export interface ImprovementItem {
  area: string;
  priority: "high" | "medium" | "low";
  action: string;
  resources?: string[];
}

export interface KeyMetrics {
  averageWPM: number;
  averageFillerRate: number;
  starComplianceRate: number;
  averageConfidence: number;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Recording state
export type RecordingState = "idle" | "recording" | "paused" | "processing" | "complete";

// UI state
export interface InterviewState {
  currentQuestionIndex: number;
  questions: InterviewQuestion[];
  answers: Blob[];
  analyses: AnalysisResult[];
  recordingState: RecordingState;
  isLoading: boolean;
  error: string | null;
}
