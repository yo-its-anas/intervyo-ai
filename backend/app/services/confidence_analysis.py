"""
Confidence and quality analysis service.
Evaluates clarity, structure, persuasiveness, specificity, and professional tone.
"""

import re
from typing import List, Tuple

from app.models.schemas import ConfidenceAnalysis, ScoreComponent


class ConfidenceAnalysisService:
    """Service for analyzing response confidence and quality."""
    
    def analyze(
        self,
        text: str,
        speech_confidence: float,
        filler_rate: float,
    ) -> ConfidenceAnalysis:
        """
        Analyze overall confidence and quality of response.
        
        Args:
            text: The transcribed response
            speech_confidence: Confidence from speech metrics
            filler_rate: Filler words per minute
            
        Returns:
            ConfidenceAnalysis with component scores
        """
        # Analyze each component
        clarity = self._analyze_clarity(text, filler_rate)
        structure = self._analyze_structure(text)
        persuasiveness = self._analyze_persuasiveness(text)
        specificity = self._analyze_specificity(text)
        professional_tone = self._analyze_professional_tone(text)
        
        # Calculate overall score (weighted average)
        overall_score = int(
            clarity.score * 0.2 +
            structure.score * 0.25 +
            persuasiveness.score * 0.2 +
            specificity.score * 0.2 +
            professional_tone.score * 0.15
        )
        
        # Adjust based on speech metrics
        overall_score = int(overall_score * 0.7 + speech_confidence * 0.3)
        overall_score = min(max(overall_score, 0), 100)
        
        return ConfidenceAnalysis(
            overallScore=overall_score,
            clarity=clarity,
            structure=structure,
            persuasiveness=persuasiveness,
            specificity=specificity,
            professionalTone=professional_tone,
        )
    
    def _analyze_clarity(self, text: str, filler_rate: float) -> ScoreComponent:
        """Analyze clarity of expression."""
        score = 80
        highlights = []
        improvements = []
        
        # Check sentence length (shorter is clearer)
        sentences = re.split(r"[.!?]+", text)
        avg_sentence_length = sum(len(s.split()) for s in sentences) / max(len(sentences), 1)
        
        if avg_sentence_length <= 20:
            highlights.append("Good sentence length for clarity")
        elif avg_sentence_length > 30:
            score -= 15
            improvements.append("Break long sentences into shorter ones")
        else:
            score -= 5
        
        # Check for complex words (readability)
        complex_word_pattern = r"\b\w{12,}\b"
        complex_words = len(re.findall(complex_word_pattern, text))
        
        if complex_words > 5:
            score -= 10
            improvements.append("Use simpler words where possible")
        
        # Filler words impact clarity
        if filler_rate > 4:
            score -= 15
            improvements.append("Reduce filler words for clearer delivery")
        elif filler_rate > 2:
            score -= 5
        else:
            highlights.append("Clean speech with minimal fillers")
        
        # Check for clear connectors
        connector_patterns = [
            r"\bfirst(ly)?\b", r"\bsecond(ly)?\b", r"\bfinally\b",
            r"\bhowever\b", r"\btherefore\b", r"\bconsequently\b",
        ]
        connector_count = sum(
            len(re.findall(p, text, re.IGNORECASE))
            for p in connector_patterns
        )
        
        if connector_count >= 3:
            highlights.append("Good use of transitional phrases")
            score += 5
        
        score = min(max(score, 0), 100)
        
        feedback = self._generate_clarity_feedback(score)
        
        return ScoreComponent(
            score=score,
            feedback=feedback,
            highlights=highlights,
            improvements=improvements,
        )
    
    def _analyze_structure(self, text: str) -> ScoreComponent:
        """Analyze response structure and organization."""
        score = 70
        highlights = []
        improvements = []
        
        # Check for structural indicators
        intro_patterns = [
            r"^(so|well|let me|i would like|i want to)\b",
            r"\b(to answer|in response|regarding)\b",
        ]
        
        body_patterns = [
            r"\b(first|second|third|then|next|after)\b",
            r"\b(for example|specifically|in particular)\b",
        ]
        
        conclusion_patterns = [
            r"\b(in conclusion|overall|to summarize|ultimately|as a result)\b",
            r"\b(this (led|resulted|showed|demonstrated))\b",
        ]
        
        text_lower = text.lower()
        
        # Check introduction
        has_intro = any(
            re.search(p, text_lower[:200])
            for p in intro_patterns
        )
        if has_intro:
            score += 10
            highlights.append("Clear introduction to your response")
        else:
            improvements.append("Start with a clear framing statement")
        
        # Check body structure
        body_matches = sum(
            len(re.findall(p, text_lower))
            for p in body_patterns
        )
        if body_matches >= 3:
            score += 15
            highlights.append("Well-organized main content")
        elif body_matches >= 1:
            score += 5
        else:
            improvements.append("Use sequencing words (first, then, finally)")
        
        # Check conclusion
        has_conclusion = any(
            re.search(p, text_lower[-300:])
            for p in conclusion_patterns
        )
        if has_conclusion:
            score += 10
            highlights.append("Strong conclusion with results")
        else:
            improvements.append("End with clear outcomes or conclusions")
        
        score = min(max(score, 0), 100)
        feedback = self._generate_structure_feedback(score)
        
        return ScoreComponent(
            score=score,
            feedback=feedback,
            highlights=highlights,
            improvements=improvements,
        )
    
    def _analyze_persuasiveness(self, text: str) -> ScoreComponent:
        """Analyze how persuasive and compelling the response is."""
        score = 65
        highlights = []
        improvements = []
        
        text_lower = text.lower()
        
        # Strong action verbs
        strong_verbs = [
            r"\b(achieved|delivered|led|created|built|launched|transformed)\b",
            r"\b(drove|spearheaded|pioneered|orchestrated|implemented)\b",
            r"\b(exceeded|surpassed|outperformed|maximized|optimized)\b",
        ]
        
        verb_count = sum(
            len(re.findall(p, text_lower))
            for p in strong_verbs
        )
        
        if verb_count >= 4:
            score += 20
            highlights.append("Excellent use of strong action verbs")
        elif verb_count >= 2:
            score += 10
            highlights.append("Good use of action verbs")
        else:
            improvements.append("Use stronger action verbs (led, achieved, delivered)")
        
        # Impact statements
        impact_patterns = [
            r"\b(resulted in|led to|enabled|improved|increased)\b",
            r"\b(saved|reduced|generated|grew|expanded)\b",
        ]
        
        impact_count = sum(
            len(re.findall(p, text_lower))
            for p in impact_patterns
        )
        
        if impact_count >= 3:
            score += 15
            highlights.append("Clear impact statements")
        elif impact_count >= 1:
            score += 5
        else:
            improvements.append("Highlight the impact of your actions")
        
        # Confident language vs hedging
        hedging = len(re.findall(
            r"\b(maybe|perhaps|i think|i guess|probably|might)\b",
            text_lower
        ))
        
        if hedging > 3:
            score -= 15
            improvements.append("Avoid hedging words - be more assertive")
        elif hedging > 1:
            score -= 5
        else:
            highlights.append("Confident, assertive language")
        
        score = min(max(score, 0), 100)
        feedback = self._generate_persuasiveness_feedback(score)
        
        return ScoreComponent(
            score=score,
            feedback=feedback,
            highlights=highlights,
            improvements=improvements,
        )
    
    def _analyze_specificity(self, text: str) -> ScoreComponent:
        """Analyze how specific and detailed the response is."""
        score = 60
        highlights = []
        improvements = []
        
        # Check for numbers and metrics
        number_patterns = [
            r"\b\d+\s*(%|percent)\b",
            r"\$\d+",
            r"\b\d+\s*(million|thousand|k|m)\b",
            r"\b\d+\s*(users|customers|clients|people|team members)\b",
            r"\b\d+\s*(months?|weeks?|days?|years?)\b",
        ]
        
        metric_count = sum(
            len(re.findall(p, text, re.IGNORECASE))
            for p in number_patterns
        )
        
        if metric_count >= 4:
            score += 25
            highlights.append("Excellent use of specific metrics")
        elif metric_count >= 2:
            score += 15
            highlights.append("Good use of quantifiable data")
        elif metric_count >= 1:
            score += 5
        else:
            improvements.append("Add specific numbers and metrics")
        
        # Check for specific examples
        example_patterns = [
            r"\b(for example|for instance|specifically|such as)\b",
            r"\b(one (example|case|instance))\b",
        ]
        
        example_count = sum(
            len(re.findall(p, text, re.IGNORECASE))
            for p in example_patterns
        )
        
        if example_count >= 2:
            score += 15
            highlights.append("Concrete examples provided")
        elif example_count >= 1:
            score += 5
        else:
            improvements.append("Include specific examples")
        
        # Check for vague language
        vague_patterns = [
            r"\b(a lot|many|some|several|various|stuff|things)\b",
            r"\b(good|bad|great|nice|interesting)\b(?!\s+\w+\s+\w+)",
        ]
        
        vague_count = sum(
            len(re.findall(p, text, re.IGNORECASE))
            for p in vague_patterns
        )
        
        if vague_count > 5:
            score -= 15
            improvements.append("Replace vague terms with specific details")
        elif vague_count > 2:
            score -= 5
        
        score = min(max(score, 0), 100)
        feedback = self._generate_specificity_feedback(score)
        
        return ScoreComponent(
            score=score,
            feedback=feedback,
            highlights=highlights,
            improvements=improvements,
        )
    
    def _analyze_professional_tone(self, text: str) -> ScoreComponent:
        """Analyze professional tone and language."""
        score = 80
        highlights = []
        improvements = []
        
        text_lower = text.lower()
        
        # Check for unprofessional language
        casual_patterns = [
            r"\b(gonna|wanna|gotta|kinda|sorta|dunno)\b",
            r"\b(awesome|cool|crazy|insane|nuts)\b",
            r"\b(like|literally|basically|honestly)\b",
        ]
        
        casual_count = sum(
            len(re.findall(p, text_lower))
            for p in casual_patterns
        )
        
        if casual_count > 5:
            score -= 20
            improvements.append("Use more formal language")
        elif casual_count > 2:
            score -= 10
            improvements.append("Reduce casual expressions")
        else:
            highlights.append("Professional vocabulary")
        
        # Check for first person (appropriate for interviews)
        first_person = len(re.findall(r"\bi\s+\w+", text_lower))
        total_sentences = len(re.split(r"[.!?]+", text))
        
        if total_sentences > 0:
            ratio = first_person / total_sentences
            if 0.3 <= ratio <= 0.8:
                highlights.append("Good balance of I statements")
            elif ratio > 0.8:
                improvements.append("Balance I statements with team contributions")
        
        # Check for professional framing
        professional_patterns = [
            r"\b(collaborated|partnered|coordinated)\b",
            r"\b(stakeholders?|leadership|management)\b",
            r"\b(strategy|initiative|objective)\b",
        ]
        
        professional_count = sum(
            len(re.findall(p, text_lower))
            for p in professional_patterns
        )
        
        if professional_count >= 3:
            score += 10
            highlights.append("Strong professional framing")
        
        score = min(max(score, 0), 100)
        feedback = self._generate_tone_feedback(score)
        
        return ScoreComponent(
            score=score,
            feedback=feedback,
            highlights=highlights,
            improvements=improvements,
        )
    
    def _generate_clarity_feedback(self, score: int) -> str:
        if score >= 80:
            return "Your response is clear and easy to follow."
        elif score >= 60:
            return "Generally clear, with some room for improvement."
        else:
            return "Work on making your points more concise and clear."
    
    def _generate_structure_feedback(self, score: int) -> str:
        if score >= 80:
            return "Excellent structure with clear organization."
        elif score >= 60:
            return "Decent structure. Add clearer transitions."
        else:
            return "Improve organization with clear beginning, middle, and end."
    
    def _generate_persuasiveness_feedback(self, score: int) -> str:
        if score >= 80:
            return "Compelling and persuasive delivery."
        elif score >= 60:
            return "Reasonably convincing. Use stronger language."
        else:
            return "Work on making your case more compelling."
    
    def _generate_specificity_feedback(self, score: int) -> str:
        if score >= 80:
            return "Rich in specific details and examples."
        elif score >= 60:
            return "Good details. Add more metrics where possible."
        else:
            return "Add more specific examples and numbers."
    
    def _generate_tone_feedback(self, score: int) -> str:
        if score >= 80:
            return "Professional and appropriate tone throughout."
        elif score >= 60:
            return "Generally professional. Watch casual language."
        else:
            return "Adopt a more professional speaking style."


# Singleton instance
_confidence_service = ConfidenceAnalysisService()


def get_confidence_analysis_service() -> ConfidenceAnalysisService:
    """Get the confidence analysis service singleton."""
    return _confidence_service
