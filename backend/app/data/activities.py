"""Hardcoded activity catalog."""
from app.models.activity import Activity, ActivityType


ACTIVITY_CATALOG: dict[str, Activity] = {
    "diaphragmatic-breathing": Activity(
        id="diaphragmatic-breathing",
        name="Diaphragmatic Breathing with Extended Exhale",
        description="Focused breathing to reduce stress and anxiety, and enhance mindfulness.",
        instructions="Inhale through nose 4s, exhale through nose or pursed lips 6s. Repeat for 4 minutes.",
        duration_minutes=4,
        type=ActivityType.BREATHING,
    ),
    "breathing-walk": Activity(
        id="breathing-walk",
        name="Breathing Walk (Cadence 3:4)",
        description="Easy walking to activate the parasympathetic nervous system and reduce stress.",
        instructions="Inhale for 3 steps, exhale for 4 steps during easy walk.",
        duration_minutes=None,
        type=ActivityType.WALKING,
    ),
    "music-relaxation": Activity(
        id="music-relaxation",
        name="Music Assisted Relaxation",
        description="Relaxing music to reduce stress and anxiety.",
        instructions="Listen to slow tempo, no lyrics playlist or nature sounds while breathing slowly.",
        duration_minutes=None,
        type=ActivityType.AUDIO,
    ),
}


def get_all_activities() -> list[Activity]:
    """Get all activities from the catalog."""
    return list(ACTIVITY_CATALOG.values())


def get_activity_by_id(activity_id: str) -> Activity | None:
    """Get a specific activity by ID."""
    return ACTIVITY_CATALOG.get(activity_id)


def get_valid_activity_ids() -> set[str]:
    """Get set of valid activity IDs."""
    return set(ACTIVITY_CATALOG.keys())
