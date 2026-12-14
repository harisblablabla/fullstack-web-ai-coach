"""Patients endpoint for RAG personalization."""
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.data.database import get_db
from app.models.patient import PatientsResponse
from app.services.fhir_parser import ingest_synthea_directory
from app.services.rag_service import get_rag_service
from app.services.patient_service import get_patient_service


router = APIRouter(prefix="/patients", tags=["patients"])


@router.get("", response_model=PatientsResponse)
async def get_patients(
    db: AsyncSession = Depends(get_db),
):
    """Get all patients in the system.
    
    Returns list of patients for the patient selector UI.
    """
    service = get_rag_service(db)
    patients = await service.get_all_patients()
    return PatientsResponse(patients=patients)

@router.get("/{patient_id}/notes")
async def get_patients_notes(
    patient_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Get all notes for a specific patient."""
    service = get_patient_service(db)
    notes = await service.get_patient_notes(patient_id)
    return notes


@router.post("/ingest")
async def ingest_synthea_data(
    directory: str = "/app/synthea_output",
    db: AsyncSession = Depends(get_db),
):
    """Ingest Synthea FHIR data from a directory.
    
    This endpoint parses FHIR bundles and stores patient data
    with embeddings for RAG personalization.
    
    Args:
        directory: Path to synthea_output directory (default: /app/synthea_output)
    """
    dir_path = Path(directory)
    
    if not dir_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Directory not found: {directory}"
        )
    
    result = await ingest_synthea_directory(db, dir_path)
    
    return {
        "status": "success",
        "message": f"Ingested {result['files_processed']} FHIR bundles",
        "details": result,
    }
