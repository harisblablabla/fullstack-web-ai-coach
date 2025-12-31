"""Pydantic models for activities."""
from enum import Enum
from pydantic import BaseModel


class ActivityType(str, Enum):
    """Type of wellness activity."""
    BREATHING = "breathing"
    WALKING = "walking"
    AUDIO = "audio"


class Activity(BaseModel):
    """Wellness activity schema."""
    id: str
    name: str
    description: str
    instructions: str
    duration_minutes: int | None = None
    type: ActivityType


class SuggestedActivity(BaseModel):
    """Activity suggested by AI with relevance reason."""
    id: str
    name: str
    description: str
    instructions: str
    duration_minutes: int | None = None
    type: ActivityType
    relevance_reason: str


class ActivitiesResponse(BaseModel):
    """Response for GET /activities endpoint."""
    activities: list[Activity]
