"""Main API router aggregating all endpoints."""
from fastapi import APIRouter

from app.api.endpoints import (
    activities_router,
    chat_router,
    health_router,
    patients_router,
)


router = APIRouter()

# Include all endpoint routers
router.include_router(health_router)
router.include_router(activities_router)
router.include_router(chat_router)
router.include_router(patients_router)
