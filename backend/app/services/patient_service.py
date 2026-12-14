import logging
from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger(__name__)

class PatientService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_patient_notes(self, patient_id: str):
        logger.info("called")
        """Get all notes for a specific patient."""
        return await self.db.execute(
            """
            SELECT * FROM patient_notes
            WHERE patient_id = :patient_id
            """,
            {"patient_id": patient_id},
        )

def get_patient_service(db: AsyncSession) -> PatientService:
    """Create patient service with database session."""
    return PatientService(db)