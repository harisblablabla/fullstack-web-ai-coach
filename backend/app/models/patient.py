"""Pydantic models for patient data and notes."""
from datetime import datetime
from pydantic import BaseModel, Field


class PatientNote(BaseModel):
    """Patient note stored in the database."""
    id: str
    patient_id: str
    content: str
    source: str  # 'fhir', 'manual', 'chat_history'
    metadata: dict | None = None
    created_at: datetime


class PatientInfo(BaseModel):
    """Basic patient information."""
    id: str
    name: str
    birth_date: str | None = None
    gender: str | None = None


class PatientsResponse(BaseModel):
    """Response for GET /patients endpoint."""
    patients: list[PatientInfo]
