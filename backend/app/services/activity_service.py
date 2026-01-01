"""Activity service."""
from app.data.activities import get_activity_by_id, get_all_activities
from app.models.activity import ActivitiesResponse, Activity


class ActivityService:
    """Service for managing wellness activities."""
    
    def get_all(self) -> ActivitiesResponse:
        """Get all available activities."""
        activities = get_all_activities()
        return ActivitiesResponse(activities=activities)
    
    def get_by_id(self, activity_id: str) -> Activity | None:
        """Get a specific activity by ID."""
        return get_activity_by_id(activity_id)


# Singleton instance
_activity_service: ActivityService | None = None


def get_activity_service() -> ActivityService:
    """Get or create activity service instance."""
    global _activity_service
    if _activity_service is None:
        _activity_service = ActivityService()
    return _activity_service
