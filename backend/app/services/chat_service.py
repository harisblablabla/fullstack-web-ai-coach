"""Chat service orchestrating AI responses."""
import logging

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.guardrails import (
    check_emergency,
    parse_ai_response,
    sanitize_answer,
    validate_activity_ids,
)
from app.core.prompts import SYSTEM_PROMPT, build_chat_prompt
from app.data.activities import get_activity_by_id
from app.models.chat import ChatRequest, ChatResponse, SuggestedActivityResponse
from app.services.openrouter import get_openrouter_service
from app.services.rag_service import get_rag_service


logger = logging.getLogger(__name__)


class ChatService:
    """Service for handling chat interactions."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self.openrouter = get_openrouter_service()
        self.rag_service = get_rag_service(db)
    
    async def process_message(self, request: ChatRequest) -> ChatResponse:
        """Process a chat message and generate AI response.
        
        Args:
            request: Chat request with question and optional patient_id
            
        Returns:
            ChatResponse with answer and suggested activities
        """
        # Check for emergency situations first
        emergency_response = check_emergency(request.question)
        if emergency_response:
            return ChatResponse(
                answer=emergency_response,
                suggested_activities=[],
                context_notes_used=None,
            )
        
        # Get patient context if patient_id provided
        context = None
        context_note_ids = None
        
        if request.patient_id:
            context, context_note_ids = await self.rag_service.get_relevant_context(
                patient_id=request.patient_id,
                query=request.question,
            )
            if context_note_ids:
                logger.info(f"Using {len(context_note_ids)} notes for context")
        
        # Build prompt and call AI
        logger.info('after relevant context')
        logger.info(context)
        user_prompt = build_chat_prompt(request.question, context)
        
        try:
            raw_response = await self.openrouter.chat_completion(
                system_prompt=SYSTEM_PROMPT,
                user_message=user_prompt,
            )
        except Exception as e:
            logger.error(f"AI service error: {e}")
            return ChatResponse(
                answer="I'm having trouble processing your request right now. Please try again in a moment.",
                suggested_activities=[],
                context_notes_used=context_note_ids,
            )
        
        # Parse and validate AI response
        parsed = parse_ai_response(raw_response)
        logger.info('raw response')
        logger.info(raw_response)
        logger.info('parsed')
        logger.info(parsed)
        
        # Sanitize answer
        answer = sanitize_answer(parsed.get("answer", ""))
        
        # Validate and build activity suggestions
        valid_activity_ids = validate_activity_ids(parsed.get("activity_ids", []))
        activity_reasons = parsed.get("activity_reasons", {})
        
        suggested_activities = []
        for activity_id in valid_activity_ids:
            activity = get_activity_by_id(activity_id)
            if activity:
                suggested_activities.append(
                    SuggestedActivityResponse(
                        id=activity.id,
                        name=activity.name,
                        description=activity.description,
                        relevance_reason=activity_reasons.get(
                            activity_id, 
                            "This activity may help with your current situation."
                        ),
                    )
                )
        
        return ChatResponse(
            answer=answer,
            suggested_activities=suggested_activities,
            context_notes_used=context_note_ids if context_note_ids else None,
        )


def get_chat_service(db: AsyncSession) -> ChatService:
    """Create chat service with database session."""
    return ChatService(db)
