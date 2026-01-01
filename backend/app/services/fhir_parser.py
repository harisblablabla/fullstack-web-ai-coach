"""FHIR parser for Synthea data ingestion."""
import json
import logging
from pathlib import Path
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.data.models import PatientModel, PatientNoteModel
from app.services.openrouter import get_openrouter_service


logger = logging.getLogger(__name__)


class FHIRParser:
    """parser for Synthea FHIR data."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self.openrouter = get_openrouter_service()
    
    async def ingest_fhir_bundle(self, bundle_path: Path) -> dict[str, Any]:
        """Ingest a FHIR bundle file and store patient data.
        
        Args:
            bundle_path: Path to FHIR bundle JSON file
            
        Returns:
            Summary of ingested data
        """
        logger.info(f"Ingesting FHIR bundle: {bundle_path}")
        
        with open(bundle_path, "r") as f:
            bundle = json.load(f)
        
        if bundle.get("resourceType") != "Bundle":
            raise ValueError("Invalid FHIR bundle: missing resourceType")
        
        entries = bundle.get("entry", [])
        
        patient_id = None
        patient_name = None
        notes_created = 0
        
        for entry in entries:
            resource = entry.get("resource", {})
            resource_type = resource.get("resourceType")
            
            if resource_type == "Patient":
                patient_id, patient_name = await self._process_patient(resource)
            elif resource_type in ("Condition", "Observation", "MedicationRequest", "Procedure"):
                if patient_id:
                    await self._process_clinical_resource(resource, patient_id, resource_type)
                    notes_created += 1
        
        await self.db.commit()
        
        return {
            "patient_id": patient_id,
            "patient_name": patient_name,
            "notes_created": notes_created,
        }
    
    async def _process_patient(self, resource: dict) -> tuple[str, str]:
        """Process Patient resource."""
        patient_id = resource.get("id", "")
        
        # Extract name
        names = resource.get("name", [])
        name_parts = []
        if names:
            name = names[0]
            if name.get("given"):
                name_parts.extend(name["given"])
            if name.get("family"):
                name_parts.append(name["family"])
        
        patient_name = " ".join(name_parts) if name_parts else "Unknown"
        
        # Extract other info
        birth_date = resource.get("birthDate")
        gender = resource.get("gender")
        
        # Create or update patient
        existing = await self.db.get(PatientModel, patient_id)
        if existing:
            existing.name = patient_name
            existing.birth_date = birth_date
            existing.gender = gender
        else:
            patient = PatientModel(
                id=patient_id,
                name=patient_name,
                birth_date=birth_date,
                gender=gender,
                metadata_={"source": "synthea"},
            )
            self.db.add(patient)
        
        logger.info(f"Processed patient: {patient_name} ({patient_id})")
        return patient_id, patient_name
    
    async def _process_clinical_resource(
        self,
        resource: dict,
        patient_id: str,
        resource_type: str,
    ) -> None:
        """Process clinical resource and create note (embeddings generated later)."""
        # Build human-readable note content
        content = self._format_resource_as_note(resource, resource_type)
        if not content:
            return
        
        try:
            # Create note without embedding - embeddings generated separately
            note = PatientNoteModel(
                patient_id=patient_id,
                content=content,
                source="synthea",
                metadata_={
                    "resource_type": resource_type,
                    "resource_id": resource.get("id"),
                },
                embedding=None,  # Generated later in startup
            )
            self.db.add(note)
            
        except Exception as e:
            logger.error(f"Failed to create note: {e}")
    
    def _format_resource_as_note(self, resource: dict, resource_type: str) -> str:
        """Format FHIR resource as human-readable note."""
        parts = [f"[{resource_type}]"]
        
        if resource_type == "Condition":
            code = resource.get("code", {})
            if coding := code.get("coding", []):
                parts.append(f"Diagnosis: {coding[0].get('display', 'Unknown condition')}")
            if onset := resource.get("onsetDateTime"):
                parts.append(f"Onset: {onset[:10]}")
            if status := resource.get("clinicalStatus", {}).get("coding", []):
                parts.append(f"Status: {status[0].get('code', 'unknown')}")
                
        elif resource_type == "Observation":
            code = resource.get("code", {})
            if coding := code.get("coding", []):
                parts.append(f"Observation: {coding[0].get('display', 'Unknown')}")
            if value := resource.get("valueQuantity"):
                parts.append(f"Value: {value.get('value')} {value.get('unit', '')}")
            elif value_codeable := resource.get("valueCodeableConcept"):
                if coding := value_codeable.get("coding", []):
                    parts.append(f"Result: {coding[0].get('display', '')}")
                    
        elif resource_type == "MedicationRequest":
            if med := resource.get("medicationCodeableConcept", {}).get("coding", []):
                parts.append(f"Medication: {med[0].get('display', 'Unknown')}")
            if status := resource.get("status"):
                parts.append(f"Status: {status}")
                
        elif resource_type == "Procedure":
            code = resource.get("code", {})
            if coding := code.get("coding", []):
                parts.append(f"Procedure: {coding[0].get('display', 'Unknown')}")
            if performed := resource.get("performedDateTime"):
                parts.append(f"Date: {performed[:10]}")
        
        return " | ".join(parts) if len(parts) > 1 else ""


async def ingest_synthea_directory(db: AsyncSession, directory: Path) -> dict[str, Any]:
    """Ingest all FHIR bundles from a Synthea output directory.
    
    Args:
        db: Database session
        directory: Path to synthea_output/fhir directory
        
    Returns:
        Summary of ingested data
    """
    parser = FHIRParser(db)
    results = []
    
    fhir_dir = directory / "fhir" if (directory / "fhir").exists() else directory
    
    for bundle_file in fhir_dir.glob("*.json"):
        try:
            result = await parser.ingest_fhir_bundle(bundle_file)
            results.append(result)
        except Exception as e:
            logger.error(f"Failed to ingest {bundle_file}: {e}")
    
    return {
        "files_processed": len(results),
        "patients": results,
    }
