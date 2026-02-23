"""
Interview question generator service.
Generates role-specific questions based on role and experience level.
Uses Mistral LLM for custom roles.
"""

import json
import re
import random
import uuid
import logging
from typing import List, Dict, Optional
import httpx

from app.core.config import settings
from app.models.schemas import InterviewQuestion, ExperienceLevel

logger = logging.getLogger(__name__)

# Primary roles with predefined questions
PRIMARY_ROLES = {"sde", "pm", "marketing", "devops"}

# Question bank organized by role and category
QUESTION_BANK: Dict[str, Dict[str, List[dict]]] = {
    "sde": {
        "behavioral": [
            {
                "question": "Tell me about a time when you had to debug a critical production issue under pressure. How did you approach it?",
                "difficulty": "hard",
                "tips": ["Describe the urgency and impact", "Explain your debugging process", "Share the resolution and prevention measures"],
            },
            {
                "question": "Describe a situation where you disagreed with a technical decision made by your team. How did you handle it?",
                "difficulty": "medium",
                "tips": ["Focus on constructive communication", "Explain your reasoning", "Share the outcome"],
            },
            {
                "question": "Tell me about a project where you had to learn a new technology quickly. How did you approach the learning process?",
                "difficulty": "easy",
                "tips": ["Describe your learning strategy", "Mention resources used", "Share how you applied the knowledge"],
            },
            {
                "question": "Describe a time when you had to balance technical debt with new feature development. What was your approach?",
                "difficulty": "hard",
                "tips": ["Explain the trade-offs considered", "Describe prioritization criteria", "Share the impact of your decision"],
            },
            {
                "question": "Tell me about a time when you mentored a junior developer. What was your approach?",
                "difficulty": "medium",
                "tips": ["Describe your mentoring style", "Share specific examples", "Discuss the outcomes"],
            },
        ],
        "technical": [
            {
                "question": "Walk me through how you would design a URL shortening service like bit.ly. What are the key considerations?",
                "difficulty": "hard",
                "tips": ["Discuss scale and requirements", "Cover database design", "Address caching and redirect logic"],
            },
            {
                "question": "Explain a complex technical concept you worked with recently to a non-technical stakeholder.",
                "difficulty": "medium",
                "tips": ["Use analogies", "Avoid jargon", "Focus on business impact"],
            },
            {
                "question": "Describe your approach to code reviews. What do you look for?",
                "difficulty": "easy",
                "tips": ["Mention code quality aspects", "Discuss constructive feedback", "Share examples"],
            },
        ],
    },
    "pm": {
        "behavioral": [
            {
                "question": "Tell me about a product you launched from ideation to release. What was your role and what challenges did you face?",
                "difficulty": "hard",
                "tips": ["Cover the full lifecycle", "Highlight your specific contributions", "Discuss metrics and outcomes"],
            },
            {
                "question": "Describe a time when you had to say no to a stakeholder request. How did you handle it?",
                "difficulty": "medium",
                "tips": ["Explain your reasoning", "Describe the communication approach", "Share the resolution"],
            },
            {
                "question": "Tell me about a time when you had to make a product decision with incomplete data. What was your approach?",
                "difficulty": "hard",
                "tips": ["Describe the uncertainty", "Explain your decision framework", "Share the outcome"],
            },
            {
                "question": "How do you prioritize features when you have limited engineering resources?",
                "difficulty": "medium",
                "tips": ["Describe your prioritization framework", "Give specific examples", "Discuss stakeholder alignment"],
            },
        ],
        "strategy": [
            {
                "question": "How would you measure the success of a new feature? Walk me through your metrics framework.",
                "difficulty": "medium",
                "tips": ["Discuss leading vs lagging indicators", "Cover quantitative and qualitative", "Explain iteration based on data"],
            },
            {
                "question": "Describe your approach to user research. How do you translate insights into product decisions?",
                "difficulty": "easy",
                "tips": ["Cover research methods", "Explain synthesis process", "Give examples of impact"],
            },
        ],
    },
    "marketing": {
        "behavioral": [
            {
                "question": "Tell me about a marketing campaign you led that exceeded expectations. What made it successful?",
                "difficulty": "hard",
                "tips": ["Share specific metrics", "Explain strategy and execution", "Discuss learnings"],
            },
            {
                "question": "Describe a campaign that did not perform as expected. What did you learn?",
                "difficulty": "medium",
                "tips": ["Be honest about challenges", "Focus on learnings", "Explain how you adapted"],
            },
            {
                "question": "How do you approach collaboration with sales and product teams?",
                "difficulty": "easy",
                "tips": ["Give specific examples", "Discuss communication strategies", "Share successful outcomes"],
            },
        ],
        "strategy": [
            {
                "question": "How do you measure ROI on marketing initiatives? Walk me through your approach.",
                "difficulty": "hard",
                "tips": ["Cover attribution models", "Discuss tools and metrics", "Give specific examples"],
            },
            {
                "question": "Describe your approach to market segmentation and targeting.",
                "difficulty": "medium",
                "tips": ["Explain methodology", "Give examples", "Discuss personalization"],
            },
        ],
    },
    "devops": {
        "behavioral": [
            {
                "question": "Tell me about a production incident you handled. How did you manage the situation?",
                "difficulty": "hard",
                "tips": ["Describe the incident", "Explain your response process", "Share prevention measures"],
            },
            {
                "question": "Describe a time when you significantly improved deployment processes. What was the impact?",
                "difficulty": "medium",
                "tips": ["Explain the before and after", "Share specific metrics", "Discuss team adoption"],
            },
            {
                "question": "How do you balance security with developer productivity?",
                "difficulty": "medium",
                "tips": ["Discuss trade-offs", "Give specific examples", "Share your philosophy"],
            },
        ],
        "technical": [
            {
                "question": "Describe your experience with infrastructure as code. What tools have you used and why?",
                "difficulty": "easy",
                "tips": ["Cover tools like Terraform, CloudFormation", "Explain benefits", "Share examples"],
            },
            {
                "question": "How would you design a CI/CD pipeline for a microservices architecture?",
                "difficulty": "hard",
                "tips": ["Discuss stages and tools", "Cover testing strategies", "Address rollback mechanisms"],
            },
        ],
    },
}

# Experience level modifiers
LEVEL_MODIFIERS = {
    "entry": {
        "focus": ["learning", "collaboration", "basic technical skills"],
        "difficulty_weights": {"easy": 0.5, "medium": 0.4, "hard": 0.1},
    },
    "mid": {
        "focus": ["ownership", "technical depth", "cross-functional work"],
        "difficulty_weights": {"easy": 0.2, "medium": 0.5, "hard": 0.3},
    },
    "senior": {
        "focus": ["leadership", "mentoring", "technical strategy"],
        "difficulty_weights": {"easy": 0.1, "medium": 0.4, "hard": 0.5},
    },
    "lead": {
        "focus": ["vision", "team building", "organizational impact"],
        "difficulty_weights": {"easy": 0.05, "medium": 0.35, "hard": 0.6},
    },
}

# LLM prompt for generating questions
QUESTION_GENERATION_PROMPT = """<s>[INST] You are an expert interview coach. Generate {count} behavioral and technical interview questions for a {experience_level} level {role} position.

Requirements:
- Questions should be appropriate for {experience_level} experience level
- Mix of behavioral (STAR-style) and role-specific technical questions
- Questions should assess relevant skills for a {role}
- Each question should have practical tips for answering

Return your response in this exact JSON format:
{{
    "questions": [
        {{
            "question": "The interview question text",
            "category": "Behavioral or Technical",
            "difficulty": "easy/medium/hard",
            "tips": ["tip 1", "tip 2", "tip 3"]
        }}
    ]
}}

Return ONLY valid JSON, no other text. [/INST]</s>"""


class QuestionGeneratorService:
    """Service for generating interview questions."""

    def __init__(self):
        self.api_url = f"{settings.HF_INFERENCE_API_URL}/{settings.LLM_MODEL}"
        self.headers = {
            "Authorization": f"Bearer {settings.HF_API_TOKEN}",
            "Content-Type": "application/json",
        }

    def generate(
        self,
        role: str,
        experience_level: ExperienceLevel,
        count: int = 5,
    ) -> List[InterviewQuestion]:
        """
        Generate interview questions based on role and experience.

        Args:
            role: The target role (primary role or custom string)
            experience_level: The experience level
            count: Number of questions to generate

        Returns:
            List of InterviewQuestion objects
        """
        # Check if it's a primary role with predefined questions
        role_lower = role.lower()
        if role_lower in PRIMARY_ROLES:
            return self._generate_from_bank(role_lower, experience_level, count)

        # For custom roles, try LLM generation
        import asyncio
        try:
            loop = asyncio.get_event_loop()
        except RuntimeError:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)

        questions = loop.run_until_complete(
            self._generate_with_llm(role, experience_level, count)
        )

        if questions:
            return questions

        # Fallback: use SDE questions as generic template
        return self._generate_from_bank("sde", experience_level, count)

    def _generate_from_bank(
        self,
        role: str,
        experience_level: ExperienceLevel,
        count: int,
    ) -> List[InterviewQuestion]:
        """Generate questions from predefined question bank."""
        role_questions = QUESTION_BANK.get(role, QUESTION_BANK["sde"])
        level_config = LEVEL_MODIFIERS.get(experience_level, LEVEL_MODIFIERS["mid"])

        # Collect all questions for the role
        all_questions = []
        for category, questions in role_questions.items():
            for q in questions:
                all_questions.append({
                    **q,
                    "category": category.title(),
                })

        # Weight by difficulty based on experience level
        weights = level_config["difficulty_weights"]

        def get_weight(question):
            return weights.get(question["difficulty"], 0.3)

        # Select questions with weighted random sampling
        selected = []
        available = all_questions.copy()

        for _ in range(min(count, len(available))):
            if not available:
                break

            # Calculate weights
            question_weights = [get_weight(q) for q in available]
            total_weight = sum(question_weights)

            if total_weight == 0:
                chosen = random.choice(available)
            else:
                r = random.uniform(0, total_weight)
                cumulative = 0
                chosen = available[0]
                for q, w in zip(available, question_weights):
                    cumulative += w
                    if r <= cumulative:
                        chosen = q
                        break

            selected.append(chosen)
            available.remove(chosen)

        # Convert to InterviewQuestion objects
        questions = []
        for i, q in enumerate(selected):
            questions.append(
                InterviewQuestion(
                    id=f"q-{uuid.uuid4().hex[:8]}",
                    question=q["question"],
                    category=q["category"],
                    difficulty=q["difficulty"],
                    tips=q.get("tips", []),
                )
            )

        return questions

    async def _generate_with_llm(
        self,
        role: str,
        experience_level: str,
        count: int,
    ) -> Optional[List[InterviewQuestion]]:
        """Generate questions using Mistral LLM."""
        if not settings.HF_API_TOKEN:
            logger.warning("No HF_API_TOKEN configured, skipping LLM generation")
            return None

        try:
            prompt = QUESTION_GENERATION_PROMPT.format(
                count=count,
                experience_level=experience_level,
                role=role,
            )

            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    self.api_url,
                    headers=self.headers,
                    json={
                        "inputs": prompt,
                        "parameters": {
                            "max_new_tokens": 1500,
                            "temperature": 0.7,
                            "return_full_text": False,
                        }
                    }
                )

                if response.status_code != 200:
                    logger.warning(f"LLM API returned {response.status_code}")
                    return None

                result = response.json()

                if isinstance(result, list) and len(result) > 0:
                    generated_text = result[0].get("generated_text", "")
                else:
                    return None

                return self._parse_llm_response(generated_text, count)

        except Exception as e:
            logger.error(f"LLM question generation error: {e}")
            return None

    def _parse_llm_response(
        self,
        response: str,
        count: int,
    ) -> Optional[List[InterviewQuestion]]:
        """Parse JSON from LLM response."""
        try:
            json_match = re.search(r"\{[\s\S]*\}", response)
            if not json_match:
                return None

            data = json.loads(json_match.group())
            questions_data = data.get("questions", [])

            if not questions_data:
                return None

            questions = []
            for i, q in enumerate(questions_data[:count]):
                difficulty = q.get("difficulty", "medium").lower()
                if difficulty not in ["easy", "medium", "hard"]:
                    difficulty = "medium"

                questions.append(
                    InterviewQuestion(
                        id=f"q-{uuid.uuid4().hex[:8]}",
                        question=q.get("question", ""),
                        category=q.get("category", "General"),
                        difficulty=difficulty,
                        tips=q.get("tips", [])[:3],
                    )
                )

            return questions if questions else None

        except json.JSONDecodeError as e:
            logger.warning(f"Failed to parse LLM JSON: {e}")
            return None


# Singleton instance
_question_service: Optional[QuestionGeneratorService] = None


def get_question_generator_service() -> QuestionGeneratorService:
    """Get the question generator service singleton."""
    global _question_service
    if _question_service is None:
        _question_service = QuestionGeneratorService()
    return _question_service
