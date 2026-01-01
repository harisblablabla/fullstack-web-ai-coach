"""Chat endpoint."""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.data.database import get_db
from app.models.chat import ChatRequest, ChatResponse
from app.services.chat_service import get_chat_service


router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db),
):
    """Process a health-related question and return AI response.
    
    The AI will:
    - Provide supportive health coaching guidance
    - Suggest 0-2 wellness activities when appropriate
    - Use patient context if patient_id is provided (RAG)
    
    Safety guardrails are in place to:
    - Detect emergency situations and advise seeking care
    - Avoid medical diagnoses or treatment recommendations
    - Validate AI responses before returning
    
    Args:
        request: ChatRequest with question and optional patient_id
        
    Returns:
        ChatResponse with answer, suggested activities, and context note IDs
    """
    service = get_chat_service(db)
    return await service.process_message(request)
