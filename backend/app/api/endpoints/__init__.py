"""API endpoints package."""
from app.api.endpoints.activities import router as activities_router
from app.api.endpoints.chat import router as chat_router
from app.api.endpoints.health import router as health_router
from app.api.endpoints.patients import router as patients_router

__all__ = [
    "activities_router",
    "chat_router",
    "health_router",
    "patients_router",
]
