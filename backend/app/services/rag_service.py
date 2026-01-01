"""RAG service for patient context retrieval."""
import logging
from typing import Any

from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.data.models import PatientModel, PatientNoteModel
from app.models.patient import PatientInfo, PatientNote
from app.services.openrouter import get_openrouter_service


logger = logging.getLogger(__name__)


class RAGService:
    """Service for RAG-based patient context retrieval."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self.openrouter = get_openrouter_service()
    
    async def get_relevant_context(
        self,
        patient_id: str,
        query: str,
        top_k: int = 5,
    ) -> tuple[str, list[str]]:
        """Retrieve relevant patient context for a query.
        
        Args:
            patient_id: Patient identifier
            query: User's question to find relevant context for
            top_k: Number of most relevant notes to retrieve
            
        Returns:
            Tuple of (formatted context string, list of note IDs used)
        """
        try:
            # Generate embedding for the query
            query_embedding = await self.openrouter.generate_embedding(query)
            
            # Search for similar notes using pgvector
            # Using cosine distance (<=> operator)
            # Format embedding as a proper vector string
            embedding_str = "[" + ",".join(str(x) for x in query_embedding) + "]"
            
            result = await self.db.execute(
                text(f"""
                    SELECT id, content, source, metadata, 
                           1 - (embedding <=> '{embedding_str}'::vector) as similarity
                    FROM patient_notes
                    WHERE patient_id = :patient_id
                    AND embedding IS NOT NULL
                    ORDER BY embedding <=> '{embedding_str}'::vector
                    LIMIT :top_k
                """),
                {
                    "patient_id": patient_id,
                    "top_k": top_k,
                }
            )
            
            rows = result.fetchall()
            
            if not rows:
                logger.info(f"No notes found for patient {patient_id}")
                return "", []
            
            # Format context and collect note IDs
            note_ids = []
            context_parts = []
            
            for row in rows:
                note_ids.append(row.id)
                source = row.source or "unknown"
                context_parts.append(f"[{source}] {row.content}")
            
            context = "\n\n".join(context_parts)
            
            logger.info(f"Retrieved {len(note_ids)} notes for patient {patient_id}")
            return context, note_ids
            
        except Exception as e:
            logger.error(f"Error retrieving patient context: {e}")
            return "", []
    
    async def get_all_patients(self) -> list[PatientInfo]:
        """Get all patients in the system."""
        result = await self.db.execute(
            select(PatientModel).order_by(PatientModel.name)
        )
        patients = result.scalars().all()
        
        return [
            PatientInfo(
                id=p.id,
                name=p.name,
                birth_date=p.birth_date,
                gender=p.gender,
            )
            for p in patients
        ]
    
    async def store_patient_note(
        self,
        patient_id: str,
        content: str,
        source: str,
        metadata: dict[str, Any] | None = None,
    ) -> str:
        """Store a new patient note with embedding.
        
        Args:
            patient_id: Patient identifier
            content: Note content
            source: Source of the note ('fhir', 'manual', 'synthea')
            metadata: Optional metadata dict
            
        Returns:
            ID of the created note
        """
        try:
            # Generate embedding for the content
            embedding = await self.openrouter.generate_embedding(content)
            
            note = PatientNoteModel(
                patient_id=patient_id,
                content=content,
                source=source,
                metadata_=metadata,
                embedding=embedding,
            )
            
            self.db.add(note)
            await self.db.flush()
            
            logger.info(f"Stored note {note.id} for patient {patient_id}")
            return note.id
            
        except Exception as e:
            logger.error(f"Error storing patient note: {e}")
            raise


def get_rag_service(db: AsyncSession) -> RAGService:
    """Create RAG service with database session."""
    return RAGService(db)
