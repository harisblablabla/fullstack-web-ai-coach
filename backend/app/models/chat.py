"""Pydantic models for chat functionality."""
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    """Request body for POST /chat endpoint."""
    question: str = Field(
        ..., 
        min_length=1, 
        max_length=1000,
        description="Patient's health-related question"
    )
    patient_id: str | None = Field(
        default=None,
        description="Optional patient ID for personalized responses via RAG"
    )


class ChatResponse(BaseModel):
    """Response for POST /chat endpoint."""
    answer: str = Field(
        ...,
        description="AI-generated health coaching response"
    )
    suggested_activities: list["SuggestedActivityResponse"] = Field(
        default_factory=list,
        description="0-2 suggested wellness activities"
    )
    context_notes_used: list[str] | None = Field(
        default=None,
        description="IDs of patient notes used for context (RAG)"
    )


class SuggestedActivityResponse(BaseModel):
    """Activity suggestion in chat response."""
    id: str
    name: str
    description: str
    relevance_reason: str


# Update forward reference
ChatResponse.model_rebuild()
