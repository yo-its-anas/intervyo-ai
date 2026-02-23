"""
Interview API routes.
Handles transcription, analysis, question generation, and report endpoints.
"""

import logging
import os
from typing import List
from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import JSONResponse

from app.models.schemas import (
    InterviewConfigRequest,
    InterviewQuestion,
    TranscriptionResult,
    AnalysisResult,
    AnalyzeRequest,
    FinalReport,
    FillerAnalysis,
    SpeechMetrics,
    STARAnalysis,
    ConfidenceAnalysis,
)
from app.services.transcription_service import get_transcription_service
from app.services.filler_analysis import get_filler_analysis_service
from app.services.speech_metrics import get_speech_metrics_service
from app.services.star_analysis import get_star_analysis_service
from app.services.confidence_analysis import get_confidence_analysis_service
from app.services.question_generator import get_question_generator_service
from app.services.final_report import get_final_report_service
from app.core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()

# Transcript debug file path
TRANSCRIPT_DEBUG_PATH = "/tmp/last_transcript.txt"


def log_transcript(transcript: str) -> None:
    """Log transcript for debugging purposes."""
    if transcript is None:
        logger.warning("Transcript is None - cannot log")
        return

    # Log to console with clear formatting
    separator = "=" * 50
    print(f"\n{separator}")
    print("========== TRANSCRIPT ==========")
    print(transcript)
    print(separator)
    print()

    # Log to file
    try:
        with open(TRANSCRIPT_DEBUG_PATH, "w", encoding="utf-8") as f:
            f.write(transcript)
        logger.info(f"Transcript saved to {TRANSCRIPT_DEBUG_PATH}")
    except Exception as e:
        logger.warning(f"Failed to save transcript to file: {e}")

    # Log metadata
    word_count = len(transcript.split()) if transcript else 0
    char_count = len(transcript) if transcript else 0
    logger.info(f"Transcript length: {word_count} words, {char_count} characters")


@router.post("/generate-questions", response_model=List[InterviewQuestion])
async def generate_questions(config: InterviewConfigRequest):
    """
    Generate interview questions based on role and experience level.

    Args:
        config: Interview configuration with role and experience level

    Returns:
        List of interview questions
    """
    try:
        logger.info(f"Generating questions for role={config.role}, level={config.experience_level}")
        service = get_question_generator_service()
        questions = service.generate(
            role=config.role,
            experience_level=config.experience_level,
            count=config.question_count,
        )
        logger.info(f"Generated {len(questions)} questions successfully")
        return questions
    except Exception as e:
        logger.error(f"Question generation failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/transcribe", response_model=TranscriptionResult)
async def transcribe_audio(
    audio: UploadFile = File(..., description="Audio file to transcribe"),
):
    """
    Transcribe audio file to text using Whisper.

    Args:
        audio: Audio file (webm, wav, mp3, ogg, m4a)

    Returns:
        Transcription result with text and metadata
    """
    # Validate file type
    filename = audio.filename or "recording.webm"
    extension = filename.split(".")[-1].lower()

    logger.info(f"Audio received: filename={filename}, format={extension}")

    if extension not in settings.SUPPORTED_AUDIO_FORMATS:
        logger.warning(f"Unsupported audio format: {extension}")
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported audio format. Supported: {settings.SUPPORTED_AUDIO_FORMATS}",
        )

    try:
        # Read audio data
        audio_data = await audio.read()
        audio_size = len(audio_data)
        logger.info(f"Audio data read: {audio_size} bytes")

        if audio_size == 0:
            logger.error("Empty audio file received")
            raise HTTPException(status_code=400, detail="Empty audio file")

        # Transcribe
        service = get_transcription_service()
        result = await service.transcribe_audio(audio_data, filename)

        logger.info(f"Transcription completed: {len(result.text)} chars, {result.duration}s")

        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Transcription failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")


@router.post("/analyze", response_model=AnalysisResult)
async def analyze_response(request: AnalyzeRequest):
    """
    Analyze transcribed text for filler words, STAR structure, confidence, etc.

    Args:
        request: Analysis request with transcription and metadata

    Returns:
        Complete analysis result
    """
    try:
        # Safe transcript extraction
        text = request.transcript if request.transcript else ""

        # Log transcript for debugging
        log_transcript(text)

        # Validate transcript
        if not text or not text.strip():
            logger.error("Empty or None transcript received")
            raise HTTPException(
                status_code=400,
                detail="Transcript is empty or missing",
            )

        text = text.strip()

        # Safe duration extraction with fallback
        duration = request.duration if request.duration and request.duration > 0 else 1.0
        logger.info(f"Analysis started: duration={duration}s")

        word_count = len(text.split())
        if word_count < settings.MIN_WORDS_FOR_ANALYSIS:
            logger.warning(f"Transcript too short: {word_count} words")
            raise HTTPException(
                status_code=400,
                detail=f"Response too short. Minimum {settings.MIN_WORDS_FOR_ANALYSIS} words required. Got {word_count}.",
            )

        # Run analyses with error handling
        logger.info("Starting filler analysis...")
        filler_service = get_filler_analysis_service()
        filler_result = filler_service.analyze(text, duration)
        logger.info(f"Filler analysis complete: {filler_result.total_fillers} fillers found")

        logger.info("Starting speech metrics analysis...")
        speech_service = get_speech_metrics_service()
        speech_result = speech_service.analyze(text, duration)
        logger.info(f"Speech metrics complete: WPM={speech_result.words_per_minute}")

        logger.info("Starting STAR analysis...")
        star_service = get_star_analysis_service()
        star_result = await star_service.analyze(text)
        logger.info(f"STAR analysis complete: score={star_result.overall_score}, hasStructure={star_result.has_structure}")

        logger.info("Starting confidence analysis...")
        confidence_service = get_confidence_analysis_service()
        confidence_result = confidence_service.analyze(
            text,
            speech_result.estimated_confidence,
            filler_result.filler_rate,
        )
        logger.info(f"Confidence analysis complete: score={confidence_result.overall_score}")

        # Build transcription result
        transcription = TranscriptionResult(
            text=text,
            duration=duration,
            wordCount=word_count,
            language="en",
            confidence=0.95,
        )

        logger.info("Analysis completed successfully")

        return AnalysisResult(
            transcription=transcription,
            fillerAnalysis=filler_result,
            speechMetrics=speech_result,
            starAnalysis=star_result,
            confidenceAnalysis=confidence_result,
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Analysis failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@router.post("/report", response_model=FinalReport)
async def generate_report(
    session_id: str,
    config: InterviewConfigRequest,
    questions: List[InterviewQuestion],
    analyses: List[AnalysisResult],
):
    """
    Generate comprehensive final report.

    Args:
        session_id: Session identifier
        config: Interview configuration
        questions: List of questions
        analyses: List of analysis results

    Returns:
        Final comprehensive report
    """
    try:
        logger.info(f"Generating report for session {session_id}")

        if not session_id:
            raise HTTPException(status_code=400, detail="Session ID is required")

        if not questions:
            raise HTTPException(status_code=400, detail="Questions list is empty")

        if not analyses:
            raise HTTPException(status_code=400, detail="Analyses list is empty")

        service = get_final_report_service()
        report = service.generate(
            session_id=session_id,
            config=config,
            questions=questions,
            analyses=analyses,
        )

        logger.info(f"Report generated successfully for session {session_id}")
        return report

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Report generation failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Report generation failed: {str(e)}")
