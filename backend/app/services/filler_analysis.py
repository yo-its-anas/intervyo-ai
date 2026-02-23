"""
Filler word detection and analysis service.
Uses regex patterns and frequency analysis to detect filler words.
"""

import re
from typing import List, Dict, Tuple
from collections import Counter

from app.models.schemas import FillerAnalysis, FillerWord


# Common filler words and phrases
FILLER_PATTERNS = [
    # Single word fillers
    r"\bum+\b",
    r"\buh+\b",
    r"\bah+\b",
    r"\ber+\b",
    r"\bhmm+\b",
    r"\bhuh\b",
    r"\bwow\b",
    
    # Phrase fillers
    r"\byou know\b",
    r"\blike\b(?!\s+(?:a|the|to|it|this|that|when|if|because))",  # Exclude proper usage
    r"\bi mean\b",
    r"\bso+\b(?=\s*,|\s+um|\s+uh|\s*$)",  # "So" at start of sentence or before pause
    r"\bbasically\b",
    r"\bliterally\b",
    r"\bactually\b",
    r"\bobviously\b",
    r"\bhonestly\b",
    r"\banyway\b",
    r"\bkind of\b",
    r"\bsort of\b",
    r"\btype of\b",
    r"\byou see\b",
    r"\bi guess\b",
    r"\bi think\b(?=\s*,)",  # Only when used as filler
    r"\bwell\b(?=\s*,|\s+um|\s+uh)",  # "Well" as filler
    r"\bright\b(?=\s*[,?])",  # "Right" seeking validation
    r"\bokay so\b",
    r"\band then\b(?=\s*,|\s+and)",  # Repetitive "and then"
]

# Compile patterns for efficiency
COMPILED_PATTERNS = [
    (re.compile(pattern, re.IGNORECASE), pattern)
    for pattern in FILLER_PATTERNS
]


class FillerAnalysisService:
    """Service for detecting and analyzing filler words in text."""
    
    def analyze(self, text: str, duration: float) -> FillerAnalysis:
        """
        Analyze text for filler words.
        
        Args:
            text: Transcribed text to analyze
            duration: Duration of audio in seconds
            
        Returns:
            FillerAnalysis with detected fillers and metrics
        """
        # Detect all filler words
        filler_counts = self._detect_fillers(text)
        
        # Calculate metrics
        total_fillers = sum(filler_counts.values())
        total_words = len(text.split())
        
        # Calculate filler rate per minute
        duration_minutes = max(duration / 60, 0.5)  # Minimum 30 seconds
        filler_rate = round(total_fillers / duration_minutes, 2)
        
        # Calculate clean speech percentage
        if total_words > 0:
            clean_percentage = round(
                ((total_words - total_fillers) / total_words) * 100, 1
            )
        else:
            clean_percentage = 100.0
        
        # Convert to FillerWord objects
        filler_words = [
            FillerWord(word=word, count=count)
            for word, count in sorted(
                filler_counts.items(),
                key=lambda x: x[1],
                reverse=True
            )
        ]
        
        return FillerAnalysis(
            fillerWords=filler_words,
            totalFillers=total_fillers,
            fillerRate=filler_rate,
            cleanSpeechPercentage=clean_percentage,
        )
    
    def _detect_fillers(self, text: str) -> Dict[str, int]:
        """
        Detect filler words in text using regex patterns.
        
        Args:
            text: Text to analyze
            
        Returns:
            Dictionary of filler words and their counts
        """
        filler_counts: Counter = Counter()
        
        for pattern, _ in COMPILED_PATTERNS:
            matches = pattern.findall(text)
            for match in matches:
                # Normalize the match
                normalized = match.lower().strip()
                if normalized:
                    filler_counts[normalized] += 1
        
        return dict(filler_counts)
    
    def get_suggestions(self, filler_analysis: FillerAnalysis) -> List[str]:
        """
        Generate improvement suggestions based on filler analysis.
        
        Args:
            filler_analysis: The filler analysis result
            
        Returns:
            List of improvement suggestions
        """
        suggestions = []
        
        if filler_analysis.total_fillers == 0:
            return ["Excellent! No filler words detected. Keep up the great work!"]
        
        # General suggestion based on rate
        if filler_analysis.filler_rate > 5:
            suggestions.append(
                "Your filler word rate is high. Practice pausing instead of using fillers."
            )
        elif filler_analysis.filler_rate > 3:
            suggestions.append(
                "Consider reducing filler words. Try taking a breath instead."
            )
        
        # Specific suggestions for common fillers
        top_fillers = filler_analysis.filler_words[:3]
        for filler in top_fillers:
            if filler.word in ["um", "uh", "ah", "er"]:
                suggestions.append(
                    f"You used '{filler.word}' {filler.count} times. "
                    "Try pausing silently instead."
                )
            elif filler.word == "like":
                suggestions.append(
                    f"The word 'like' appeared {filler.count} times. "
                    "Be more direct in your statements."
                )
            elif filler.word == "you know":
                suggestions.append(
                    f"'You know' was used {filler.count} times. "
                    "Assume your listener doesn't know - explain clearly."
                )
            elif filler.word in ["basically", "literally", "actually"]:
                suggestions.append(
                    f"'{filler.word.title()}' was overused ({filler.count} times). "
                    "These words often add no meaning."
                )
        
        return suggestions[:5]  # Limit to 5 suggestions


# Singleton instance
_filler_service = FillerAnalysisService()


def get_filler_analysis_service() -> FillerAnalysisService:
    """Get the filler analysis service singleton."""
    return _filler_service
