"""
Transcription service using OpenAI Whisper model.
Handles audio file processing and speech-to-text conversion.
"""

import os
import uuid
import logging
import subprocess
import tempfile
from typing import Optional, Tuple
import torch
import whisper
import numpy as np

from app.core.config import settings
from app.models.schemas import TranscriptionResult

logger = logging.getLogger(__name__)


class TranscriptionService:
    """Service for transcribing audio using Whisper."""

    def __init__(self):
        self.model: Optional[whisper.Whisper] = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self._load_model()

    def _load_model(self) -> None:
        """Load the Whisper model."""
        try:
            logger.info(f"Loading Whisper model on {self.device}...")
            # Use whisper-small for balance of speed and accuracy
            self.model = whisper.load_model("small", device=self.device)
            logger.info("Whisper model loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load Whisper model: {e}")
            raise

    def _convert_to_wav(self, input_path: str) -> str:
        """
        Convert audio file to WAV format using ffmpeg.

        Args:
            input_path: Path to input audio file

        Returns:
            Path to converted WAV file
        """
        # Generate output path
        output_path = input_path.rsplit(".", 1)[0] + "_converted.wav"

        try:
            logger.info(f"Converting audio to WAV: {input_path}")

            # ffmpeg command for conversion
            # -y: overwrite output
            # -i: input file
            # -ar 16000: sample rate 16kHz (Whisper optimal)
            # -ac 1: mono channel
            # -c:a pcm_s16le: 16-bit PCM encoding
            cmd = [
                "ffmpeg",
                "-y",
                "-i", input_path,
                "-ar", "16000",
                "-ac", "1",
                "-c:a", "pcm_s16le",
                output_path
            ]

            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=60
            )

            if result.returncode != 0:
                logger.error(f"ffmpeg conversion failed: {result.stderr}")
                raise RuntimeError(f"Audio conversion failed: {result.stderr}")

            if not os.path.exists(output_path):
                raise RuntimeError("Converted audio file not created")

            file_size = os.path.getsize(output_path)
            logger.info(f"Audio converted successfully: {output_path} ({file_size} bytes)")

            return output_path

        except subprocess.TimeoutExpired:
            logger.error("ffmpeg conversion timed out")
            raise RuntimeError("Audio conversion timed out")
        except FileNotFoundError:
            logger.error("ffmpeg not found - ensure it is installed")
            raise RuntimeError("ffmpeg is not installed")
        except Exception as e:
            logger.error(f"Audio conversion error: {e}")
            raise

    def _load_audio_as_float32(self, audio_path: str) -> np.ndarray:
        """
        Load audio file as float32 numpy array.

        Args:
            audio_path: Path to audio file

        Returns:
            Audio data as float32 numpy array
        """
        try:
            # Use whisper's built-in audio loading
            audio = whisper.load_audio(audio_path)

            # Ensure float32
            audio = audio.astype(np.float32)

            logger.info(f"Audio loaded: {len(audio)} samples, dtype={audio.dtype}")

            return audio
        except Exception as e:
            logger.error(f"Failed to load audio: {e}")
            raise

    async def transcribe_audio(
        self,
        audio_data: bytes,
        filename: str
    ) -> TranscriptionResult:
        """
        Transcribe audio data to text.

        Args:
            audio_data: Raw audio bytes
            filename: Original filename for format detection

        Returns:
            TranscriptionResult with text and metadata
        """
        temp_path = None
        wav_path = None

        try:
            # Save audio to temporary file
            temp_path = self._save_temp_audio(audio_data, filename)
            logger.info(f"Audio saved to temp: {temp_path}")

            # Get original extension
            ext = filename.split(".")[-1].lower() if "." in filename else "webm"

            # Convert to WAV if not already WAV format
            if ext != "wav":
                wav_path = self._convert_to_wav(temp_path)
                audio_path = wav_path
            else:
                audio_path = temp_path

            # Load audio as float32
            audio_array = self._load_audio_as_float32(audio_path)

            # Check for empty audio
            if len(audio_array) == 0:
                logger.warning("Empty audio array - returning empty transcript")
                return TranscriptionResult(
                    text="",
                    duration=0.0,
                    wordCount=0,
                    language="en",
                    confidence=0.0,
                )

            # Calculate duration from audio array (16kHz sample rate)
            audio_duration = len(audio_array) / 16000.0
            logger.info(f"Audio duration: {audio_duration:.2f}s")

            # Transcribe using Whisper
            logger.info("Starting Whisper transcription...")
            result = self.model.transcribe(
                audio_array,
                language="en",
                task="transcribe",
                fp16=(self.device == "cuda"),
            )

            # Extract text safely - never return None
            text = result.get("text", "")
            if text is None:
                text = ""
            text = text.strip()

            # Calculate metrics
            word_count = len(text.split()) if text else 0

            # Calculate confidence from segments if available
            confidence = self._calculate_confidence(result)

            logger.info(f"Transcription complete: {word_count} words, confidence={confidence:.3f}")

            return TranscriptionResult(
                text=text,
                duration=round(audio_duration, 2),
                wordCount=word_count,
                language=result.get("language", "en"),
                confidence=confidence,
            )

        except Exception as e:
            logger.error(f"Transcription failed: {e}", exc_info=True)
            raise
        finally:
            # Cleanup temp files
            for path in [temp_path, wav_path]:
                if path and os.path.exists(path):
                    try:
                        os.remove(path)
                        logger.debug(f"Cleaned up temp file: {path}")
                    except Exception as e:
                        logger.warning(f"Failed to cleanup {path}: {e}")

    def _save_temp_audio(self, audio_data: bytes, filename: str) -> str:
        """Save audio data to a temporary file."""
        # Get extension from filename
        ext = filename.split(".")[-1] if "." in filename else "webm"

        # Ensure temp directory exists
        os.makedirs(settings.TEMP_DIR, exist_ok=True)

        # Generate unique filename
        temp_filename = f"{uuid.uuid4()}.{ext}"
        temp_path = os.path.join(settings.TEMP_DIR, temp_filename)

        # Write audio data
        with open(temp_path, "wb") as f:
            f.write(audio_data)

        logger.info(f"Saved temp audio: {temp_path} ({len(audio_data)} bytes)")

        return temp_path

    def _get_audio_duration(self, audio_path: str) -> float:
        """Get the duration of an audio file in seconds using ffprobe."""
        try:
            cmd = [
                "ffprobe",
                "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                audio_path
            ]

            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=10
            )

            if result.returncode == 0 and result.stdout.strip():
                duration = float(result.stdout.strip())
                return round(duration, 2)

        except Exception as e:
            logger.warning(f"ffprobe duration check failed: {e}")

        # Fallback: try librosa with warning suppression
        try:
            import warnings
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                import librosa
                duration = librosa.get_duration(path=audio_path)
                return round(duration, 2)
        except Exception as e:
            logger.warning(f"librosa duration check failed: {e}")

        return 0.0

    def _calculate_confidence(self, result: dict) -> float:
        """Calculate average confidence from Whisper segments."""
        segments = result.get("segments", [])
        if not segments:
            return 0.95  # Default confidence

        # Calculate average probability across segments
        probs = []
        for segment in segments:
            if "avg_logprob" in segment:
                # Convert log probability to probability
                prob = np.exp(segment["avg_logprob"])
                probs.append(min(prob, 1.0))

        if probs:
            avg_confidence = sum(probs) / len(probs)
            # Normalize to 0-1 range (logprobs can be quite low)
            normalized = min(max(avg_confidence * 2, 0.5), 1.0)
            return round(normalized, 3)

        return 0.95


# Singleton instance
_transcription_service: Optional[TranscriptionService] = None


def get_transcription_service() -> TranscriptionService:
    """Get or create the transcription service singleton."""
    global _transcription_service
    if _transcription_service is None:
        _transcription_service = TranscriptionService()
    return _transcription_service
