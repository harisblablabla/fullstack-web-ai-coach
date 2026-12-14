# Synthea Data Flow Explanation

## Overview

Synthea generates **synthetic patient data** in FHIR format. This data is then ingested into the database to enable **RAG personalization** - allowing the AI to provide context-aware responses based on patient medical history.

---

## Is Synthea in Docker Compose?

**No, Synthea runs separately.** Here's why:

1. **Synthea is a data generator** - you run it once to create patient files
2. **Docker Compose runs the application** - backend, frontend, database
3. Synthea output is **mounted as a volume** in docker-compose.yml for the backend to read

---

## Step-by-Step Flow

### Step 1: Generate Synthea Data (Run Separately)

```bash
# This command runs OUTSIDE of docker-compose
docker run --rm -v "$PWD/synthea_output:/output" \
  synthetichealth/synthea:latest \
  -p 3 \
  --exporter.fhir.export=true
```

**What happens:**
- Synthea container starts
- Generates 3 random patients with realistic medical histories
- Exports FHIR JSON files to `./synthea_output/fhir/`
- Container stops and removes itself (`--rm`)

**Output structure:**
```
synthea_output/
└── fhir/
    ├── Patient-abc123.json
    ├── Patient-def456.json
    └── Patient-xyz789.json
```

Each file contains a FHIR Bundle with:
- Patient demographics
- Conditions (diagnoses)
- Observations (vitals, lab results)
- Medications
- Procedures

---

### Step 2: Start Docker Compose

```bash
docker compose up --build
```

**What happens:**
- PostgreSQL starts with pgvector extension
- Backend starts and mounts `./synthea_output` as read-only volume
- Frontend starts

**docker-compose.yml snippet:**
```yaml
backend:
  volumes:
    - ./synthea_output:/app/synthea_output:ro  # ← Mounts Synthea output
```

---

### Step 3: Ingest Data via API

```bash
# Call the ingestion endpoint
curl -X POST "http://localhost:8000/patients/ingest"
```

**Code Flow:**

#### 1. API Endpoint (`backend/app/api/endpoints/patients.py`)
```python
@router.post("/ingest")
async def ingest_synthea_data(
    directory: str = "/app/synthea_output",  # ← Default path in container
    db: AsyncSession = Depends(get_db),
):
    result = await ingest_synthea_directory(db, Path(directory))
    return {"status": "success", "details": result}
```

#### 2. FHIR Parser (`backend/app/services/fhir_parser.py`)
```python
async def ingest_synthea_directory(db: AsyncSession, directory: Path):
    parser = FHIRParser(db)
    
    # Find all FHIR JSON files
    fhir_dir = directory / "fhir"
    
    for bundle_file in fhir_dir.glob("*.json"):
        result = await parser.ingest_fhir_bundle(bundle_file)
        # Processes each patient bundle
```

#### 3. Parse FHIR Bundle
```python
async def ingest_fhir_bundle(self, bundle_path: Path):
    with open(bundle_path, "r") as f:
        bundle = json.load(f)
    
    for entry in bundle.get("entry", []):
        resource = entry.get("resource", {})
        resource_type = resource.get("resourceType")
        
        if resource_type == "Patient":
            # Extract: name, birth_date, gender
            # Store in: patients table
            
        elif resource_type in ("Condition", "Observation", ...):
            # Extract: diagnosis, vitals, medications
            # Format as human-readable text
            # Generate embedding via OpenRouter
            # Store in: patient_notes table with vector
```

#### 4. Database Storage (`backend/app/data/models.py`)

**Patients Table:**
```sql
CREATE TABLE patients (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255),
    birth_date VARCHAR(20),
    gender VARCHAR(20),
    ...
);
```

**Patient Notes Table (with vectors):**
```sql
CREATE TABLE patient_notes (
    id VARCHAR(36) PRIMARY KEY,
    patient_id VARCHAR(255),
    content TEXT,  -- "Diagnosis: Hypertension | Status: active"
    embedding vector(1536),  -- AI-generated embedding
    ...
);
```

---

## How RAG Uses This Data

### When User Sends a Chat Message:

```
User: "I'm feeling stressed"
      ↓
1. Frontend sends: POST /chat
   {
     "question": "I'm feeling stressed",
     "patient_id": "patient-123"  ← Selected from dropdown
   }
      ↓
2. Backend (chat_service.py):
   - Generate embedding for "I'm feeling stressed"
   - Search patient_notes WHERE patient_id = "patient-123"
   - Find top-5 similar notes using vector similarity
      ↓
3. Retrieved context:
   "[Condition] Generalized Anxiety Disorder | Status: active"
   "[Medication] Sertraline 50mg | Status: active"
      ↓
4. Send to OpenRouter:
   System: "You are a health coach..."
   User: "PATIENT CONTEXT: [anxiety disorder, on medication]
          PATIENT MESSAGE: I'm feeling stressed"
      ↓
5. AI Response (personalized):
   "I see you're managing anxiety. Stress is common with your condition.
    Let's try a breathing exercise..."
```

**Code snippet (`backend/app/services/rag_service.py`):**
```python
async def get_relevant_context(self, patient_id: str, query: str):
    # Generate embedding for query
    query_embedding = await self.openrouter.generate_embedding(query)
    
    # Vector similarity search
    result = await self.db.execute(
        text("""
            SELECT id, content, 
                   1 - (embedding <=> :embedding::vector) as similarity
            FROM patient_notes
            WHERE patient_id = :patient_id
            ORDER BY embedding <=> :embedding::vector
            LIMIT 5
        """),
        {"patient_id": patient_id, "embedding": str(query_embedding)}
    )
    
    # Format context for AI
    context = "\n\n".join([row.content for row in rows])
    return context, note_ids
```

---

## Summary

| Step | Command | When | Purpose |
|------|---------|------|---------|
| 1 | `docker run synthetichealth/synthea` | **Before** docker-compose | Generate patient FHIR files |
| 2 | `docker compose up` | After Synthea | Start application stack |
| 3 | `curl POST /patients/ingest` | After docker-compose | Parse FHIR → Store in DB with embeddings |
| 4 | Select patient in UI | During use | Enable RAG context retrieval |

**Key Point:** Synthea is a **one-time data generation tool**, not part of the running application. The generated files are mounted into the backend container for ingestion.
