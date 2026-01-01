"""Health check endpoint."""
from fastapi import APIRouter

from app.data.database import check_db_connection


router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check():
    """Health check endpoint for Docker/orchestration."""
    db_healthy = await check_db_connection()
    
    return {
        "status": "healthy" if db_healthy else "degraded",
        "database": "connected" if db_healthy else "disconnected",
        "version": "1.0.0",
    }
