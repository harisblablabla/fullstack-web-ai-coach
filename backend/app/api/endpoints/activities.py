"""Activities endpoint."""
from fastapi import APIRouter, HTTPException

from app.models.activity import Activity, ActivitiesResponse
from app.services.activity_service import get_activity_service


router = APIRouter(prefix="/activities", tags=["activities"])


@router.get("", response_model=ActivitiesResponse)
async def get_activities():
    """Get all available wellness activities.
    
    Returns the full activity catalog with 3 hardcoded activities.
    """
    service = get_activity_service()
    return service.get_all()


@router.get("/{activity_id}", response_model=Activity)
async def get_activity(activity_id: str):
    """Get a specific activity by ID.
    
    Available activity IDs:
    - diaphragmatic-breathing
    - breathing-walk  
    - music-relaxation
    """
    service = get_activity_service()
    activity = service.get_by_id(activity_id)
    
    if not activity:
        raise HTTPException(
            status_code=404,
            detail=f"Activity '{activity_id}' not found"
        )
    
    return activity

