"""
STAR structure analysis service.
Uses semantic pattern detection for robust STAR component identification.
"""

import re
import logging
from typing import Optional, Dict, List, Tuple
from dataclasses import dataclass

from app.models.schemas import STARAnalysis, STARComponent

logger = logging.getLogger(__name__)


@dataclass
class DetectionResult:
    """Result of detecting a STAR component."""
    detected: bool
    score: int
    matched_sentence: str
    matched_patterns: List[str]


# ============== SEMANTIC PATTERNS ==============

# Situation patterns - detect problem/context descriptions
SITUATION_PATTERNS = [
    # Temporal context
    r"\b(once|when|while|during|at the time|one day|one time)\b.*\b(system|application|service|server|database|api|website|platform|project|team|company)\b",
    r"\b(our|the|my)\s+(system|application|service|server|database|api|website|platform|project|team)\b.*\b(was|were|had|experienced|faced|encountered)\b",
    # Problem context
    r"\b(went down|crashed|failed|broke|stopped working|was down|were down)\b",
    r"\b(issue|problem|incident|outage|failure|bug|error|crisis|emergency)\b",
    r"\b(too many|overloaded|overwhelmed|flooded|spike|surge)\b",
    r"\b(users|customers|clients|requests|traffic)\b.*\b(trying|tried|attempted|accessing|accessed)\b",
    # Past tense context setters
    r"\b(there was|there were|we had|we faced|we experienced|we encountered)\b",
    r"\b(situation|scenario|context|background|circumstance)\b",
    # Project/work context
    r"\b(working on|worked on|assigned to|part of)\b.*\b(project|team|feature|system)\b",
    r"\b(at my (previous|last|former)|in my (previous|last|former))\b",
]

# Task patterns - detect responsibility/assignment
TASK_PATTERNS = [
    # Direct responsibility
    r"\bi\s+(was responsible|had to|needed to|was tasked|was assigned|was asked|was expected)\b",
    r"\b(my (role|responsibility|task|job|assignment|goal|objective) was)\b",
    # Joining/participating
    r"\bi\s+(joined|stepped in|stepped up|took over|took on|took charge|volunteered)\b",
    r"\bi\s+(was brought in|was called|was pulled into)\b",
    # Challenge identification
    r"\b(the challenge|the goal|the objective|the target|the requirement) was\b",
    r"\b(i had to|we had to|we needed to|needed to)\b.*\b(fix|solve|resolve|address|handle|manage)\b",
    # Role description
    r"\b(as (a|the|an)|in my role as)\b.*\b(engineer|developer|lead|manager|analyst|architect)\b",
]

# Action patterns - detect verbs showing actions taken
ACTION_PATTERNS = [
    # Direct action verbs (past tense)
    r"\bi\s+(implemented|created|built|developed|designed|wrote|coded|deployed)\b",
    r"\bi\s+(fixed|solved|resolved|addressed|handled|managed|debugged|troubleshot)\b",
    r"\bi\s+(restarted|rebooted|restored|recovered|migrated|upgraded|updated)\b",
    r"\bi\s+(added|removed|changed|modified|configured|optimized|refactored)\b",
    r"\bi\s+(analyzed|investigated|researched|diagnosed|identified|discovered|found)\b",
    r"\bi\s+(coordinated|collaborated|communicated|presented|documented|reviewed)\b",
    r"\bi\s+(led|organized|planned|scheduled|prioritized|delegated)\b",
    r"\bi\s+(tested|validated|verified|monitored|tracked|measured)\b",
    # Helping actions
    r"\bi\s+(helped|assisted|supported|contributed|worked on|worked with)\b",
    # Sequential actions
    r"\b(first|then|next|after that|finally|subsequently)\b.*\bi\s+\w+ed\b",
    # We actions (team context)
    r"\bwe\s+(restarted|implemented|fixed|deployed|added|created|built|resolved)\b",
    # Decision actions
    r"\bi\s+(decided to|chose to|opted to|determined to)\b",
]

# Result patterns - detect outcomes/improvements
RESULT_PATTERNS = [
    # Outcome phrases
    r"\b(as a result|in the end|ultimately|consequently|therefore|thus)\b",
    r"\b(the result|the outcome|the impact|the effect|this resulted|this led to)\b",
    r"\b(after (that|this|doing|implementing|fixing))\b",
    # Improvement verbs
    r"\b(improved|reduced|increased|decreased|saved|generated|achieved|accomplished)\b",
    r"\b(prevented|avoided|eliminated|resolved|fixed|solved|addressed)\b",
    r"\b(enabled|allowed|made possible|facilitated)\b",
    # Success indicators
    r"\b(successfully|effectively|efficiently)\b",
    r"\b(completed|finished|delivered|launched|released|shipped)\b",
    # Metrics/quantification
    r"\b(\d+\s*%|\d+\s*percent|\d+x|doubled|tripled|halved)\b",
    r"\b(zero|no more|never again|no longer)\b.*\b(issues|problems|errors|failures|incidents)\b",
    # Positive outcomes
    r"\b(works|working|stable|reliable|robust|scalable)\b.*\b(now|again|properly)\b",
    r"\b(happy|satisfied|pleased)\b.*\b(customer|client|user|stakeholder)\b",
]


class STARAnalysisService:
    """Service for analyzing STAR structure using semantic pattern detection."""

    def __init__(self):
        logger.info("STAR Analysis Service initialized (semantic pattern detection)")

    async def analyze(self, text: str) -> STARAnalysis:
        """
        Analyze text for STAR structure using semantic patterns.

        Args:
            text: The interview response text

        Returns:
            STARAnalysis with component scores
        """
        # Handle None or empty text
        if not text or not text.strip():
            logger.warning("Empty text received for STAR analysis")
            return self._create_empty_analysis()

        text = text.strip()
        logger.info(f"Starting STAR analysis for text ({len(text)} chars)")

        # Split into sentences
        sentences = self._split_sentences(text)
        logger.info(f"Split into {len(sentences)} sentences")

        # Detect each component
        situation = self._detect_component(sentences, SITUATION_PATTERNS, "SITUATION")
        task = self._detect_component(sentences, TASK_PATTERNS, "TASK")
        action = self._detect_component(sentences, ACTION_PATTERNS, "ACTION")
        result = self._detect_component(sentences, RESULT_PATTERNS, "RESULT")

        # Calculate overall score
        total_score = situation.score + task.score + action.score + result.score

        # Build components
        situation_comp = self._build_star_component(situation, "situation")
        task_comp = self._build_star_component(task, "task")
        action_comp = self._build_star_component(action, "action")
        result_comp = self._build_star_component(result, "result")

        # Count detected components
        detected_count = sum([
            situation.detected,
            task.detected,
            action.detected,
            result.detected
        ])

        # Generate feedback
        feedback = self._generate_feedback(
            situation.detected,
            task.detected,
            action.detected,
            result.detected
        )

        logger.info(
            f"STAR analysis complete: "
            f"S={situation.detected}, T={task.detected}, "
            f"A={action.detected}, R={result.detected}, "
            f"score={total_score}"
        )

        return STARAnalysis(
            hasStructure=detected_count >= 3,
            situation=situation_comp,
            task=task_comp,
            action=action_comp,
            result=result_comp,
            overallScore=total_score,
            feedback=feedback,
        )

    def _split_sentences(self, text: str) -> List[str]:
        """Split text into sentences."""
        # Handle common sentence endings
        # Split on . ! ? but be careful with abbreviations
        sentence_pattern = r'(?<=[.!?])\s+(?=[A-Z])|(?<=[.!?])$'

        # Simple split first
        raw_sentences = re.split(r'[.!?]+', text)

        # Clean and filter
        sentences = []
        for s in raw_sentences:
            s = s.strip()
            if s and len(s) > 3:  # Filter out very short fragments
                sentences.append(s)

        # If no sentences found, treat whole text as one
        if not sentences:
            sentences = [text]

        return sentences

    def _detect_component(
        self,
        sentences: List[str],
        patterns: List[str],
        component_name: str
    ) -> DetectionResult:
        """
        Detect a STAR component using semantic patterns.

        Args:
            sentences: List of sentences to analyze
            patterns: List of regex patterns to match
            component_name: Name for logging

        Returns:
            DetectionResult with detection info
        """
        matched_sentences = []
        matched_patterns = []

        for sentence in sentences:
            sentence_lower = sentence.lower()

            for pattern in patterns:
                try:
                    if re.search(pattern, sentence_lower, re.IGNORECASE):
                        matched_sentences.append(sentence)
                        matched_patterns.append(pattern)

                        logger.debug(
                            f"[{component_name}] Pattern matched: '{pattern[:50]}...' "
                            f"in sentence: '{sentence[:80]}...'"
                        )
                        break  # One match per sentence is enough
                except re.error as e:
                    logger.warning(f"Invalid regex pattern: {pattern} - {e}")

        detected = len(matched_sentences) > 0
        score = 25 if detected else 0

        # Get the best matched sentence (first one found)
        best_sentence = matched_sentences[0] if matched_sentences else ""

        if detected:
            logger.info(
                f"[{component_name}] DETECTED - {len(matched_sentences)} sentence(s) matched"
            )
            logger.info(f"[{component_name}] Best match: '{best_sentence[:100]}...'")
        else:
            logger.info(f"[{component_name}] NOT DETECTED - no patterns matched")

        return DetectionResult(
            detected=detected,
            score=score,
            matched_sentence=best_sentence,
            matched_patterns=matched_patterns[:3]  # Keep top 3
        )

    def _build_star_component(
        self,
        detection: DetectionResult,
        component_name: str
    ) -> STARComponent:
        """Build a STARComponent from detection result."""

        if detection.detected:
            content = detection.matched_sentence[:200] if detection.matched_sentence else "Detected"
        else:
            content = "Not clearly detected in response"

        suggestions = []
        if not detection.detected:
            suggestion_map = {
                "situation": "Set the scene by describing the context - when and where did this happen? What was the problem or challenge?",
                "task": "Clarify your specific responsibility or role. What were you asked or expected to do?",
                "action": "Detail the specific steps YOU took. Use 'I' statements to describe your actions.",
                "result": "Describe the outcome. What improved? Use metrics or specific achievements if possible.",
            }
            suggestions.append(suggestion_map.get(component_name, ""))

        return STARComponent(
            detected=detection.detected,
            content=content,
            score=detection.score,
            suggestions=suggestions,
        )

    def _generate_feedback(
        self,
        has_situation: bool,
        has_task: bool,
        has_action: bool,
        has_result: bool
    ) -> str:
        """Generate overall feedback based on detection results."""
        detected_count = sum([has_situation, has_task, has_action, has_result])

        missing = []
        if not has_situation:
            missing.append("Situation")
        if not has_task:
            missing.append("Task")
        if not has_action:
            missing.append("Action")
        if not has_result:
            missing.append("Result")

        if detected_count == 4:
            return (
                "Excellent STAR structure! All components are clearly present. "
                "Your response demonstrates strong storytelling and clear communication."
            )
        elif detected_count == 3:
            return (
                f"Good structure overall. Consider strengthening the {missing[0]} "
                f"component to complete your STAR response."
            )
        elif detected_count == 2:
            return (
                f"Partial STAR structure detected. Work on adding clearer "
                f"{' and '.join(missing)} components to strengthen your response."
            )
        elif detected_count == 1:
            return (
                f"Limited STAR structure. Missing: {', '.join(missing)}. "
                f"Try to include all four components for a complete answer."
            )
        else:
            return (
                "Your response needs more structure. Use the STAR method: "
                "describe the Situation, your Task, the Actions you took, "
                "and the Results you achieved."
            )

    def _create_empty_analysis(self) -> STARAnalysis:
        """Create an empty analysis result for invalid input."""
        empty_component = STARComponent(
            detected=False,
            content="No content to analyze",
            score=0,
            suggestions=["Provide a detailed response using the STAR method"],
        )
        return STARAnalysis(
            hasStructure=False,
            situation=empty_component,
            task=empty_component,
            action=empty_component,
            result=empty_component,
            overallScore=0,
            feedback="No response provided. Use the STAR method to structure your answer.",
        )


# Singleton instance
_star_service: Optional[STARAnalysisService] = None


def get_star_analysis_service() -> STARAnalysisService:
    """Get or create the STAR analysis service singleton."""
    global _star_service
    if _star_service is None:
        _star_service = STARAnalysisService()
    return _star_service


# ============== STANDALONE TESTING ==============

def analyze_transcript_sync(text: str) -> Dict:
    """
    Synchronous helper for testing STAR detection.

    Returns dict with:
        situation: bool
        task: bool
        action: bool
        result: bool
        score: int
        detected_sentences: dict
    """
    service = STARAnalysisService()

    if not text or not text.strip():
        return {
            "situation": False,
            "task": False,
            "action": False,
            "result": False,
            "score": 0,
            "detected_sentences": {
                "situation": "",
                "task": "",
                "action": "",
                "result": ""
            }
        }

    sentences = service._split_sentences(text.strip())

    situation = service._detect_component(sentences, SITUATION_PATTERNS, "SITUATION")
    task = service._detect_component(sentences, TASK_PATTERNS, "TASK")
    action = service._detect_component(sentences, ACTION_PATTERNS, "ACTION")
    result = service._detect_component(sentences, RESULT_PATTERNS, "RESULT")

    total_score = situation.score + task.score + action.score + result.score

    return {
        "situation": situation.detected,
        "task": task.detected,
        "action": action.detected,
        "result": result.detected,
        "score": total_score,
        "detected_sentences": {
            "situation": situation.matched_sentence,
            "task": task.matched_sentence,
            "action": action.matched_sentence,
            "result": result.matched_sentence
        }
    }


if __name__ == "__main__":
    # Test with example transcript
    logging.basicConfig(level=logging.INFO)

    test_transcript = """
    Once our application went down because too many users tried to access it at once.
    I joined the emergency call quickly. We restarted the service.
    After that we found database connections were not closing properly.
    I helped add automatic scaling and monitoring to prevent it again.
    """

    print("\n" + "=" * 60)
    print("STAR ANALYSIS TEST")
    print("=" * 60)
    print(f"\nTranscript:\n{test_transcript}")
    print("\n" + "-" * 60)

    result = analyze_transcript_sync(test_transcript)

    print(f"\nResults:")
    print(f"  Situation: {result['situation']}")
    print(f"  Task:      {result['task']}")
    print(f"  Action:    {result['action']}")
    print(f"  Result:    {result['result']}")
    print(f"  Score:     {result['score']}/100")

    print(f"\nDetected Sentences:")
    for component, sentence in result['detected_sentences'].items():
        if sentence:
            print(f"  {component.upper()}: {sentence[:80]}...")

    print("\n" + "=" * 60)
