"""AI Health Coach API - FastAPI Application."""
import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import router
from app.config import get_settings
from app.data.database import init_db


# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler."""
    # Startup
    logger.info("Starting AI Health Coach API...")
    try:
        await init_db()
        logger.info("Database initialized successfully")
        
        # Auto-ingest Synthea data and generate embeddings
        from app.data.database import get_db_context
        from app.data.models import PatientModel, PatientNoteModel
        from app.services.openrouter import get_openrouter_service
        from app.services.fhir_parser import ingest_synthea_directory
        from sqlalchemy import select, func
        
        async with get_db_context() as db:
            # Check if patients exist
            result = await db.execute(select(func.count(PatientModel.id)))
            patient_count = result.scalar() or 0
            
            # If no patients, try to ingest Synthea data
            if patient_count == 0:
                synthea_path = Path("/app/synthea_output")
                if synthea_path.exists():
                    fhir_path = synthea_path / "fhir"
                    if fhir_path.exists() and any(fhir_path.glob("*.json")):
                        logger.info("No patients found, ingesting Synthea data...")
                        try:
                            result = await ingest_synthea_directory(db, synthea_path)
                            logger.info(f"Ingested {result['patients_created']} patients and {result['notes_created']} notes")
                        except Exception as e:
                            logger.error(f"Failed to ingest Synthea data: {e}")
                    else:
                        logger.info("No Synthea FHIR files found in /app/synthea_output/fhir")
                else:
                    logger.info("No Synthea output directory found at /app/synthea_output")
            else:
                logger.info(f"Found {patient_count} existing patients, skipping Synthea ingestion")
            
            # Generate embeddings for notes without them (limit to 20 to avoid timeout)
            MAX_EMBEDDINGS = 20
            result = await db.execute(
                select(PatientNoteModel).where(PatientNoteModel.embedding.is_(None)).limit(MAX_EMBEDDINGS)
            )
            notes = result.scalars().all()
            
            if notes:
                logger.info(f"Generating embeddings for {len(notes)} notes (max {MAX_EMBEDDINGS})...")
                openrouter = get_openrouter_service()
                
                for note in notes:
                    try:
                        embedding = await openrouter.generate_embedding(note.content)
                        note.embedding = embedding
                    except Exception as e:
                        logger.error(f"Failed to generate embedding for note {note.id}: {e}")
                        break  # Stop on error to avoid hitting rate limits
                
                await db.commit()
                logger.info(f"Generated embeddings for {len(notes)} notes")
            else:
                logger.info("All notes already have embeddings")
                
    except Exception as e:
        logger.error(f"Failed to initialize database: {e}")
    
    yield
    
    # Shutdown
    logger.info("Shutting down AI Health Coach API...")


app = FastAPI(
    title=settings.app_name,
    description="AI-assisted health coaching system with RAG personalization",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API router
app.include_router(router)


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "name": settings.app_name,
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health",
    }
