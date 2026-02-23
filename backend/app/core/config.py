"""
Application configuration settings.
Uses pydantic-settings for environment variable management.
"""

from pydantic_settings import BaseSettings
from typing import List
import os


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Application
    APP_NAME: str = "IntervyoAI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # CORS
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "https://intervyo-ai.vercel.app",
    ]
    
    # HuggingFace
    HF_API_TOKEN: str = ""
    HF_INFERENCE_API_URL: str = "https://api-inference.huggingface.co/models"
    
    # Model configurations
    WHISPER_MODEL: str = "openai/whisper-small"
    LLM_MODEL: str = "HuggingFaceH4/zephyr-7b-beta"
    
    # Audio settings
    MAX_AUDIO_DURATION: int = 300  # 5 minutes
    SUPPORTED_AUDIO_FORMATS: List[str] = ["webm", "wav", "mp3", "ogg", "m4a"]
    
    # Analysis settings
    MIN_WORDS_FOR_ANALYSIS: int = 10
    DEFAULT_WPM: int = 150  # Words per minute baseline
    
    # Temp directory for audio files
    TEMP_DIR: str = "/tmp/intervyo"
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# Global settings instance
settings = Settings()

# Ensure temp directory exists
os.makedirs(settings.TEMP_DIR, exist_ok=True)
