"""
Pydantic models for API request/response schemas.
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import datetime


# ============== Enums ==============

PrimaryRole = Literal["sde", "pm", "marketing", "devops"]
ExperienceLevel = Literal["entry", "mid", "senior", "lead"]
Difficulty = Literal["easy", "medium", "hard"]
HireReadiness = Literal["strong_hire", "hire", "maybe", "no_hire"]
Priority = Literal["high", "medium", "low"]


# ============== Request Models ==============

class InterviewConfigRequest(BaseModel):
    """Request model for interview configuration."""
    role: str  # Accepts primary roles or custom role strings
    experience_level: ExperienceLevel = Field(alias="experienceLevel")
    question_count: int = Field(default=5, ge=1, le=10, alias="questionCount")

    class Config:
        populate_by_name = True


class AnalyzeRequest(BaseModel):
    """Request model for text analysis."""
    transcript: str
    question_id: Optional[str] = None
    duration: Optional[float] = None  # in seconds


class ReportRequest(BaseModel):
    """Request model for report generation."""
    session_id: str
    config: InterviewConfigRequest
    questions: List["InterviewQuestion"]
    analyses: List["AnalysisResult"]


# ============== Response Models ==============

class InterviewQuestion(BaseModel):
    """Model for an interview question."""
    id: str
    question: str
    category: str
    difficulty: Difficulty
    tips: Optional[List[str]] = None


class TranscriptionResult(BaseModel):
    """Model for transcription result."""
    text: str
    duration: float
    word_count: int = Field(alias="wordCount")
    language: str = "en"
    confidence: float = 0.95
    
    class Config:
        populate_by_name = True


class FillerWord(BaseModel):
    """Model for a detected filler word."""
    word: str
    count: int
    timestamps: Optional[List[float]] = None


class FillerAnalysis(BaseModel):
    """Model for filler word analysis."""
    filler_words: List[FillerWord] = Field(alias="fillerWords")
    total_fillers: int = Field(alias="totalFillers")
    filler_rate: float = Field(alias="fillerRate")  # per minute
    clean_speech_percentage: float = Field(alias="cleanSpeechPercentage")
    
    class Config:
        populate_by_name = True


class SpeechMetrics(BaseModel):
    """Model for speech metrics."""
    words_per_minute: int = Field(alias="wordsPerMinute")
    average_pause_duration: float = Field(alias="averagePauseDuration")
    total_pauses: int = Field(alias="totalPauses")
    speaking_time_percentage: float = Field(alias="speakingTimePercentage")
    estimated_confidence: float = Field(alias="estimatedConfidence")
    
    class Config:
        populate_by_name = True


class STARComponent(BaseModel):
    """Model for a STAR component analysis."""
    detected: bool
    content: str
    score: int = Field(ge=0, le=100)
    suggestions: List[str] = []


class STARAnalysis(BaseModel):
    """Model for STAR structure analysis."""
    has_structure: bool = Field(alias="hasStructure")
    situation: STARComponent
    task: STARComponent
    action: STARComponent
    result: STARComponent
    overall_score: int = Field(alias="overallScore", ge=0, le=100)
    feedback: str
    
    class Config:
        populate_by_name = True


class ScoreComponent(BaseModel):
    """Model for a confidence score component."""
    score: int = Field(ge=0, le=100)
    feedback: str
    highlights: List[str] = []
    improvements: List[str] = []


class ConfidenceAnalysis(BaseModel):
    """Model for confidence analysis."""
    overall_score: int = Field(alias="overallScore", ge=0, le=100)
    clarity: ScoreComponent
    structure: ScoreComponent
    persuasiveness: ScoreComponent
    specificity: ScoreComponent
    professional_tone: ScoreComponent = Field(alias="professionalTone")
    
    class Config:
        populate_by_name = True


class AnalysisResult(BaseModel):
    """Model for complete analysis result."""
    transcription: TranscriptionResult
    filler_analysis: FillerAnalysis = Field(alias="fillerAnalysis")
    speech_metrics: SpeechMetrics = Field(alias="speechMetrics")
    star_analysis: STARAnalysis = Field(alias="starAnalysis")
    confidence_analysis: ConfidenceAnalysis = Field(alias="confidenceAnalysis")
    
    class Config:
        populate_by_name = True


class KeyMetrics(BaseModel):
    """Model for key performance metrics."""
    average_wpm: int = Field(alias="averageWPM")
    average_filler_rate: float = Field(alias="averageFillerRate")
    star_compliance_rate: int = Field(alias="starComplianceRate")
    average_confidence: int = Field(alias="averageConfidence")
    
    class Config:
        populate_by_name = True


class ImprovementItem(BaseModel):
    """Model for an improvement plan item."""
    area: str
    priority: Priority
    action: str
    resources: Optional[List[str]] = None


class ReportSummary(BaseModel):
    """Model for report summary."""
    overall_score: int = Field(alias="overallScore", ge=0, le=100)
    hire_readiness: HireReadiness = Field(alias="hireReadiness")
    strengths: List[str]
    weaknesses: List[str]
    improvement_plan: List[ImprovementItem] = Field(alias="improvementPlan")
    key_metrics: KeyMetrics = Field(alias="keyMetrics")
    
    class Config:
        populate_by_name = True


class AnswerAnalysis(BaseModel):
    """Model for a single answer analysis."""
    question_id: str = Field(alias="questionId")
    analysis: AnalysisResult
    
    class Config:
        populate_by_name = True


class FinalReport(BaseModel):
    """Model for the final interview report."""
    session_id: str = Field(alias="sessionId")
    timestamp: str
    config: InterviewConfigRequest
    questions: List[InterviewQuestion]
    answers: List[AnswerAnalysis]
    summary: ReportSummary
    
    class Config:
        populate_by_name = True


# ============== Health Check ==============

class HealthResponse(BaseModel):
    """Health check response."""
    status: str = "healthy"
    version: str
    timestamp: str
