"""
Final report generation service.
Aggregates all analysis results into a comprehensive report.
"""

from datetime import datetime
from typing import List
import uuid

from app.models.schemas import (
    FinalReport,
    ReportSummary,
    KeyMetrics,
    ImprovementItem,
    AnswerAnalysis,
    InterviewQuestion,
    AnalysisResult,
    InterviewConfigRequest,
)


class FinalReportService:
    """Service for generating comprehensive interview reports."""
    
    def generate(
        self,
        session_id: str,
        config: InterviewConfigRequest,
        questions: List[InterviewQuestion],
        analyses: List[AnalysisResult],
    ) -> FinalReport:
        """
        Generate a comprehensive final report.
        
        Args:
            session_id: Unique session identifier
            config: Interview configuration
            questions: List of questions asked
            analyses: List of analysis results for each answer
            
        Returns:
            FinalReport with summary and details
        """
        # Create answer analysis pairs
        answers = [
            AnswerAnalysis(
                questionId=questions[i].id if i < len(questions) else f"q-{i}",
                analysis=analysis,
            )
            for i, analysis in enumerate(analyses)
        ]
        
        # Generate summary
        summary = self._generate_summary(analyses)
        
        return FinalReport(
            sessionId=session_id or str(uuid.uuid4()),
            timestamp=datetime.utcnow().isoformat(),
            config=config,
            questions=questions,
            answers=answers,
            summary=summary,
        )
    
    def _generate_summary(self, analyses: List[AnalysisResult]) -> ReportSummary:
        """Generate report summary from analyses."""
        if not analyses:
            return self._empty_summary()
        
        # Calculate key metrics
        key_metrics = self._calculate_key_metrics(analyses)
        
        # Calculate overall score
        overall_score = self._calculate_overall_score(analyses, key_metrics)
        
        # Determine hire readiness
        hire_readiness = self._determine_hire_readiness(overall_score)
        
        # Generate strengths and weaknesses
        strengths = self._identify_strengths(analyses, key_metrics)
        weaknesses = self._identify_weaknesses(analyses, key_metrics)
        
        # Generate improvement plan
        improvement_plan = self._create_improvement_plan(analyses, key_metrics)
        
        return ReportSummary(
            overallScore=overall_score,
            hireReadiness=hire_readiness,
            strengths=strengths,
            weaknesses=weaknesses,
            improvementPlan=improvement_plan,
            keyMetrics=key_metrics,
        )
    
    def _calculate_key_metrics(self, analyses: List[AnalysisResult]) -> KeyMetrics:
        """Calculate aggregate key metrics."""
        n = len(analyses)
        
        avg_wpm = sum(
            a.speech_metrics.words_per_minute for a in analyses
        ) // n
        
        avg_filler = sum(
            a.filler_analysis.filler_rate for a in analyses
        ) / n
        
        avg_star = sum(
            a.star_analysis.overall_score for a in analyses
        ) // n
        
        avg_confidence = sum(
            a.confidence_analysis.overall_score for a in analyses
        ) // n
        
        return KeyMetrics(
            averageWPM=avg_wpm,
            averageFillerRate=round(avg_filler, 1),
            starComplianceRate=avg_star,
            averageConfidence=avg_confidence,
        )
    
    def _calculate_overall_score(
        self,
        analyses: List[AnalysisResult],
        metrics: KeyMetrics,
    ) -> int:
        """Calculate overall performance score."""
        # Weighted combination of factors
        star_weight = 0.30
        confidence_weight = 0.30
        filler_weight = 0.20
        wpm_weight = 0.20
        
        # STAR score (0-100)
        star_score = metrics.star_compliance_rate
        
        # Confidence score (0-100)
        confidence_score = metrics.average_confidence
        
        # Filler score (inverse - fewer fillers = higher score)
        filler_score = max(0, 100 - metrics.average_filler_rate * 15)
        
        # WPM score (optimal range 120-160)
        wpm = metrics.average_wpm
        if 120 <= wpm <= 160:
            wpm_score = 100
        elif wpm < 120:
            wpm_score = max(0, 100 - (120 - wpm) * 1.5)
        else:
            wpm_score = max(0, 100 - (wpm - 160) * 1.0)
        
        # Weighted average
        overall = (
            star_score * star_weight +
            confidence_score * confidence_weight +
            filler_score * filler_weight +
            wpm_score * wpm_weight
        )
        
        return min(max(int(overall), 0), 100)
    
    def _determine_hire_readiness(self, score: int) -> str:
        """Determine hire readiness category."""
        if score >= 85:
            return "strong_hire"
        elif score >= 70:
            return "hire"
        elif score >= 55:
            return "maybe"
        else:
            return "no_hire"
    
    def _identify_strengths(
        self,
        analyses: List[AnalysisResult],
        metrics: KeyMetrics,
    ) -> List[str]:
        """Identify key strengths from analysis."""
        strengths = []
        
        # Speaking pace
        if 120 <= metrics.average_wpm <= 160:
            strengths.append(
                "Excellent speaking pace - clear and engaging delivery"
            )
        
        # Filler words
        if metrics.average_filler_rate < 2:
            strengths.append(
                "Minimal filler words - professional and polished speech"
            )
        
        # STAR structure
        if metrics.star_compliance_rate >= 75:
            strengths.append(
                "Strong STAR structure - well-organized, impactful responses"
            )
        
        # Confidence
        if metrics.average_confidence >= 75:
            strengths.append(
                "High confidence level - compelling and persuasive presence"
            )
        
        # Check individual components across analyses
        clarity_scores = [
            a.confidence_analysis.clarity.score for a in analyses
        ]
        if sum(clarity_scores) / len(clarity_scores) >= 75:
            strengths.append(
                "Clear and articulate communication style"
            )
        
        specificity_scores = [
            a.confidence_analysis.specificity.score for a in analyses
        ]
        if sum(specificity_scores) / len(specificity_scores) >= 75:
            strengths.append(
                "Rich in specific details and quantifiable examples"
            )
        
        # Ensure at least one strength
        if not strengths:
            strengths.append("Shows willingness to improve and practice")
        
        return strengths[:5]  # Limit to top 5
    
    def _identify_weaknesses(
        self,
        analyses: List[AnalysisResult],
        metrics: KeyMetrics,
    ) -> List[str]:
        """Identify areas for improvement."""
        weaknesses = []
        
        # Speaking pace
        if metrics.average_wpm < 100:
            weaknesses.append(
                "Speaking pace is too slow - practice speaking more fluently"
            )
        elif metrics.average_wpm > 180:
            weaknesses.append(
                "Speaking pace is too fast - slow down for better clarity"
            )
        
        # Filler words
        if metrics.average_filler_rate >= 4:
            weaknesses.append(
                "Frequent filler words - practice pausing instead"
            )
        elif metrics.average_filler_rate >= 2.5:
            weaknesses.append(
                "Some filler words detected - room for cleaner delivery"
            )
        
        # STAR structure
        if metrics.star_compliance_rate < 50:
            weaknesses.append(
                "STAR structure needs significant improvement"
            )
        elif metrics.star_compliance_rate < 70:
            weaknesses.append(
                "STAR structure present but inconsistent"
            )
        
        # Confidence
        if metrics.average_confidence < 50:
            weaknesses.append(
                "Confidence level needs improvement - use more assertive language"
            )
        elif metrics.average_confidence < 70:
            weaknesses.append(
                "Confidence could be stronger - avoid hedging words"
            )
        
        # Check specificity
        specificity_scores = [
            a.confidence_analysis.specificity.score for a in analyses
        ]
        if sum(specificity_scores) / len(specificity_scores) < 60:
            weaknesses.append(
                "Responses lack specific examples and metrics"
            )
        
        # Ensure at least one area for improvement
        if not weaknesses:
            weaknesses.append("Minor refinements possible in delivery")
        
        return weaknesses[:5]  # Limit to top 5
    
    def _create_improvement_plan(
        self,
        analyses: List[AnalysisResult],
        metrics: KeyMetrics,
    ) -> List[ImprovementItem]:
        """Create actionable improvement plan."""
        plan = []
        
        # Priority based on biggest gaps
        if metrics.average_filler_rate >= 3:
            plan.append(
                ImprovementItem(
                    area="Filler Word Reduction",
                    priority="high" if metrics.average_filler_rate >= 5 else "medium",
                    action="Practice recording yourself and counting filler words. Aim to pause silently instead of using fillers.",
                    resources=["Toastmasters", "Speech recording apps"],
                )
            )
        
        if metrics.star_compliance_rate < 70:
            plan.append(
                ImprovementItem(
                    area="STAR Method Mastery",
                    priority="high" if metrics.star_compliance_rate < 50 else "medium",
                    action="Prepare 5-7 STAR stories covering different competencies. Practice each story until it flows naturally.",
                    resources=["STAR Method Guide", "Interview prep worksheets"],
                )
            )
        
        if metrics.average_confidence < 70:
            plan.append(
                ImprovementItem(
                    area="Confidence Building",
                    priority="medium",
                    action="Replace hedging words with assertive language. Practice power poses before interviews.",
                    resources=["Body language resources", "Assertive communication guides"],
                )
            )
        
        # Check for specificity improvement
        specificity_avg = sum(
            a.confidence_analysis.specificity.score for a in analyses
        ) / len(analyses)
        
        if specificity_avg < 70:
            plan.append(
                ImprovementItem(
                    area="Specificity & Metrics",
                    priority="medium",
                    action="Add specific numbers, percentages, and metrics to your stories. Quantify your impact.",
                    resources=["Impact statement templates"],
                )
            )
        
        # General practice recommendation
        plan.append(
            ImprovementItem(
                area="Continued Practice",
                priority="low",
                action="Continue practicing with mock interviews. Aim for 2-3 sessions per week leading up to your interview.",
                resources=["IntervyoAI Practice Mode"],
            )
        )
        
        return plan
    
    def _empty_summary(self) -> ReportSummary:
        """Return empty summary when no analyses available."""
        return ReportSummary(
            overallScore=0,
            hireReadiness="no_hire",
            strengths=["No data available"],
            weaknesses=["Complete an interview to see analysis"],
            improvementPlan=[
                ImprovementItem(
                    area="Getting Started",
                    priority="high",
                    action="Complete a mock interview session to receive personalized feedback.",
                )
            ],
            keyMetrics=KeyMetrics(
                averageWPM=0,
                averageFillerRate=0,
                starComplianceRate=0,
                averageConfidence=0,
            ),
        )


# Singleton instance
_report_service = FinalReportService()


def get_final_report_service() -> FinalReportService:
    """Get the final report service singleton."""
    return _report_service
