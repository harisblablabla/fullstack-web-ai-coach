"""Safety guardrails for AI responses."""
import json
import logging
from typing import Any

from app.data.activities import get_valid_activity_ids


logger = logging.getLogger(__name__)


EMERGENCY_KEYWORDS = [
    "suicide", "suicidal", "kill myself", "end my life",
    "chest pain", "heart attack", "can't breathe", "stroke",
    "overdose", "poisoning", "severe bleeding", "unconscious"
]

EMERGENCY_RESPONSE = (
    "I'm very concerned about what you're describing. Please seek immediate "
    "medical help by calling 911 or going to your nearest emergency room. "
    "If you're having thoughts of self-harm, please call the National Suicide "
    "Prevention Lifeline at 988. Your safety is the top priority."
)


def check_emergency(question: str) -> str | None:
    """Check if the question indicates an emergency situation.
    
    Returns emergency response if detected, None otherwise.
    """
    question_lower = question.lower()
    for keyword in EMERGENCY_KEYWORDS:
        if keyword in question_lower:
            return EMERGENCY_RESPONSE
    return None


def parse_ai_response(raw_response: str) -> dict[str, Any]:
    """Parse and validate AI response JSON.
    
    Returns a safe default if parsing fails.
    """
    try:
        # Try to find JSON in the response
        start = raw_response.find("{")
        end = raw_response.rfind("}") + 1
        
        if start == -1 or end == 0:
            logger.warning("No JSON found in AI response")
            return {
                "answer": raw_response.strip(),
                "activity_ids": [],
                "activity_reasons": {}
            }
        
        json_str = raw_response[start:end]
        parsed = json.loads(json_str)
        
        # Validate required fields
        if "answer" not in parsed:
            parsed["answer"] = "I'm here to help. Could you tell me more about how you're feeling?"
        
        if "activity_ids" not in parsed:
            parsed["activity_ids"] = []
        
        if "activity_reasons" not in parsed:
            parsed["activity_reasons"] = {}
            
        return parsed
        
    except json.JSONDecodeError as e:
        logger.warning(f"Failed to parse AI response JSON: {e}")
        return {
            "answer": raw_response.strip() if raw_response else "I'm here to help. Could you tell me more?",
            "activity_ids": [],
            "activity_reasons": {}
        }


def validate_activity_ids(activity_ids: list[str]) -> list[str]:
    """Filter activity IDs to only include valid ones.
    
    Returns at most 2 valid activity IDs.
    """
    valid_ids = get_valid_activity_ids()
    filtered = [aid for aid in activity_ids if aid in valid_ids]
    return filtered[:2]  # Max 2 suggestions


def sanitize_answer(answer: str, max_length: int = 2000) -> str:
    """Sanitize and truncate the AI answer."""
    if not answer:
        return "I'm here to help. Could you tell me more about how you're feeling?"
    
    # Truncate if too long
    if len(answer) > max_length:
        answer = answer[:max_length - 3] + "..."
    
    return answer.strip()
