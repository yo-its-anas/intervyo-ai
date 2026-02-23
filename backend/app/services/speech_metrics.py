"""
Speech metrics analysis service.
Calculates WPM, pause estimation, and speaking confidence.
"""

import re
from typing import List, Tuple

from app.models.schemas import SpeechMetrics


class SpeechMetricsService:
    """Service for calculating speech metrics from transcribed text."""
    
    # Optimal ranges for metrics
    OPTIMAL_WPM_MIN = 120
    OPTIMAL_WPM_MAX = 160
    
    def analyze(self, text: str, duration: float) -> SpeechMetrics:
        """
        Analyze speech metrics from transcribed text.

        Args:
            text: Transcribed text
            duration: Duration of audio in seconds

        Returns:
            SpeechMetrics with calculated values
        """
        # Calculate word count
        words = text.split()
        word_count = len(words)

        # Safe duration - protect against None, zero, or negative
        safe_duration = duration if duration and duration > 0 else 0

        # Calculate words per minute: wpm = (word_count / duration_seconds) * 60
        if safe_duration <= 0:
            wpm = 0
        else:
            wpm = int((word_count / safe_duration) * 60)
        
        # Estimate pauses from sentence structure
        pause_data = self._estimate_pauses(text, safe_duration)

        # Calculate speaking time percentage
        total_pause_time = pause_data["total_pause_duration"]
        speaking_time = max(safe_duration - total_pause_time, 0)
        speaking_percentage = round((speaking_time / max(safe_duration, 1)) * 100, 1) if safe_duration > 0 else 0
        
        # Estimate confidence based on multiple factors
        confidence = self._estimate_confidence(
            wpm=wpm,
            speaking_percentage=speaking_percentage,
            text=text,
            pause_count=pause_data["pause_count"],
        )
        
        return SpeechMetrics(
            wordsPerMinute=wpm,
            averagePauseDuration=pause_data["avg_pause_duration"],
            totalPauses=pause_data["pause_count"],
            speakingTimePercentage=speaking_percentage,
            estimatedConfidence=confidence,
        )
    
    def _estimate_pauses(self, text: str, duration: float) -> dict:
        """
        Estimate pause metrics from text structure.
        
        Uses sentence endings, commas, and ellipses as pause indicators.
        """
        # Count pause indicators
        sentence_ends = len(re.findall(r"[.!?]", text))
        commas = len(re.findall(r",", text))
        ellipses = len(re.findall(r"\.\.\.", text))
        
        # Estimate pause count (natural pauses occur at punctuation)
        pause_count = sentence_ends + (commas // 2) + (ellipses * 2)
        
        # Estimate pause duration
        # Sentences typically have ~0.5s pause, commas ~0.3s
        estimated_pause_time = (
            sentence_ends * 0.5 +
            (commas // 2) * 0.3 +
            ellipses * 1.0
        )
        
        # Ensure pause time doesn't exceed reasonable percentage
        max_pause_time = duration * 0.3  # Max 30% pause time
        total_pause_duration = min(estimated_pause_time, max_pause_time)
        
        # Calculate average
        avg_pause = round(
            total_pause_duration / max(pause_count, 1), 2
        )
        
        return {
            "pause_count": pause_count,
            "total_pause_duration": total_pause_duration,
            "avg_pause_duration": avg_pause,
        }
    
    def _estimate_confidence(
        self,
        wpm: int,
        speaking_percentage: float,
        text: str,
        pause_count: int,
    ) -> float:
        """
        Estimate speaking confidence based on multiple factors.
        
        Factors considered:
        - Speaking pace (optimal range)
        - Speaking time percentage
        - Sentence complexity
        - Hedging language
        """
        score = 100.0
        
        # WPM scoring (optimal: 120-160)
        if wpm < self.OPTIMAL_WPM_MIN:
            # Too slow suggests hesitation
            penalty = (self.OPTIMAL_WPM_MIN - wpm) * 0.3
            score -= min(penalty, 20)
        elif wpm > self.OPTIMAL_WPM_MAX:
            # Too fast suggests nervousness
            penalty = (wpm - self.OPTIMAL_WPM_MAX) * 0.2
            score -= min(penalty, 15)
        
        # Speaking time scoring
        if speaking_percentage < 70:
            score -= (70 - speaking_percentage) * 0.5
        
        # Check for hedging language (reduces confidence score)
        hedging_patterns = [
            r"\bi think\b",
            r"\bmaybe\b",
            r"\bperhaps\b",
            r"\bi guess\b",
            r"\bprobably\b",
            r"\bsort of\b",
            r"\bkind of\b",
            r"\bnot sure\b",
            r"\bi believe\b",
        ]
        
        text_lower = text.lower()
        hedging_count = sum(
            len(re.findall(pattern, text_lower))
            for pattern in hedging_patterns
        )
        
        # Penalize excessive hedging
        if hedging_count > 3:
            score -= (hedging_count - 3) * 3
        
        # Check for strong, confident language (bonus)
        confident_patterns = [
            r"\bi achieved\b",
            r"\bi led\b",
            r"\bi delivered\b",
            r"\bi created\b",
            r"\bsuccessfully\b",
            r"\bexceeded\b",
            r"\bimproved\b",
            r"\bresulted in\b",
        ]
        
        confident_count = sum(
            len(re.findall(pattern, text_lower))
            for pattern in confident_patterns
        )
        
        # Bonus for confident language
        score += min(confident_count * 2, 10)
        
        # Ensure score is within bounds
        return round(max(min(score, 100), 0), 1)
    
    def get_feedback(self, metrics: SpeechMetrics) -> List[str]:
        """
        Generate feedback based on speech metrics.
        
        Args:
            metrics: The speech metrics
            
        Returns:
            List of feedback strings
        """
        feedback = []
        
        # WPM feedback
        if metrics.words_per_minute < self.OPTIMAL_WPM_MIN:
            feedback.append(
                f"Your pace ({metrics.words_per_minute} WPM) is a bit slow. "
                f"Aim for {self.OPTIMAL_WPM_MIN}-{self.OPTIMAL_WPM_MAX} WPM."
            )
        elif metrics.words_per_minute > self.OPTIMAL_WPM_MAX:
            feedback.append(
                f"Your pace ({metrics.words_per_minute} WPM) is fast. "
                "Slow down slightly for better clarity."
            )
        else:
            feedback.append(
                f"Great speaking pace ({metrics.words_per_minute} WPM)!"
            )
        
        # Speaking time feedback
        if metrics.speaking_time_percentage < 70:
            feedback.append(
                "You had significant pauses. Practice for smoother delivery."
            )
        
        # Confidence feedback
        if metrics.estimated_confidence >= 80:
            feedback.append("Your delivery sounds confident and professional!")
        elif metrics.estimated_confidence >= 60:
            feedback.append("Good confidence level. Use more assertive language.")
        else:
            feedback.append(
                "Work on sounding more confident. "
                "Avoid hedging words like 'maybe' or 'I think'."
            )
        
        return feedback


# Singleton instance
_speech_metrics_service = SpeechMetricsService()


def get_speech_metrics_service() -> SpeechMetricsService:
    """Get the speech metrics service singleton."""
    return _speech_metrics_service
