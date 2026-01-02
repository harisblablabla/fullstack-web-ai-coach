# AI Health Coach - Architecture Decisions

## Overview

This document explains the key architectural decisions made for the AI-Assisted Health Coach System MVP.

## Technology Choices

### Vector Database

**Decision: pgvector**

pgvector was chosen for MVP simplicity, single database to manage, native SQL queries, and sufficient performance for thousands of patient notes.

### Frontend Framework

**Decision: React Router v7 + Vite + TailwindCSS v4**

- **React Router v7**: Modern routing with SSR capabilities
- **Vite**: Fast development builds
- **TailwindCSS v4**: Utility-first styling with new CSS-first configuration

### Backend Architecture

**Decision: Clean Architecture with Domain Services**

```
api/        → HTTP layer (endpoints, routing)
services/   → Business logic (chat, RAG, activities)
data/       → Data access (database, catalogs)
core/       → Cross-cutting concerns (prompts, guardrails)
models/     → Pydantic schemas
```

## Key Design Decisions

### 1. Activity Catalog as Hardcoded Data

The 3 wellness activities are hardcoded rather than stored in the database because:
- Content is static and well defined
- Avoids unnecessary database complexity
- Easier to version control with code

### 2. RAG with Patient Context

When `patient_id` is provided:
1. Generate embedding for user's question
2. Vector similarity search in patient notes
3. Include top-5 relevant notes as context
4. AI generates personalized response

### 3. Safety Guardrails

Layered safety approach:
- **Emergency detection**: Keywords trigger immediate emergency response
- **System prompt**: Strict instructions against medical advice
- **Response validation**: Sanitize AI output, validate activity IDs
- **Graceful degradation**: Handle AI failures without crashing

### 4. Interactive Activity Choice

**Diaphragmatic Breathing** was chosen as the fully interactive activity because:
- Highly visual (animated breathing circle)
- Clear timing mechanics (4s inhale, 6s exhale)
- Most commonly used relaxation technique

## File Structure Rationale

### Backend (`/backend`)
```
app/
├── api/endpoints/    # One file per resource
├── services/         # One service per domain
├── data/             # Database + static data
├── core/             # Shared utilities
└── models/           # Pydantic schemas
```

### Frontend (`/web`)
```
app/
├── routes/           # Page components
├── components/       # Reusable UI
│   ├── ui/           # Base components
│   ├── chat/         # Chat-specific
│   └── activities/   # Activity-specific
├── lib/              # Utilities & hooks
└── types/            # TypeScript definitions
```

## API Design

RESTful endpoints with clear naming:
- `GET /health` - Health check
- `GET /activities` - Activity catalog
- `GET /activities/{activity_id}` - Activity details by id
- `POST /chat` - Send message, get AI response
- `GET /patients` - List patients for selector
- `POST /patients/ingest` - Import Synthea data

## Docker Configuration

Three-container setup:
1. **db**: PostgreSQL 16 with pgvector extension
2. **backend**: FastAPI with uvicorn
3. **web**: React Router production build

Health checks ensure proper startup order: db → backend → web

## Trade-offs Accepted

1. **No authentication**: MVP scope, would add JWT/OAuth for production
2. **No message persistence**: Chat history in-memory only
3. **Synchronous embeddings**: Could batch/queue for scaling
4. **Single AI model**: Hardcoded model in config, could be user-selectable

---

## Installation & How to Run

### Prerequisites

- **Docker** and **Docker Compose** installed
- **OpenRouter API key** (for AI responses and embeddings)

### Step 1: Clone and Configure Environment

```bash
# Clone the repository
git clone <repository-url>
cd backend-mobile-ai-coach-test-haris-fadhilah

# Copy environment example and add the API key
cp backend/.env.example backend/.env
```

Edit `backend/.env` with the credentials I shared within the email:
```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
DATABASE_URL=your_database_url_here
EMBEDDING_MODEL=your_embedding_model_here
```

### Step 2: Generate Synthea Patient Data

I have already generated the Synthea patient data and placed it in the `synthea_output` directory. but if you want to generate it again, you can use the following command:

```bash
# Generate 3 synthetic patients with FHIR data
docker run --rm -v "$PWD/synthea_output:/output" \
  synthetichealth/synthea:latest \
  -p 3 \
  --exporter.fhir.export=true
```

This creates patient data in `./synthea_output/fhir/`.

### Step 3: Run with Docker Compose

```bash
# Build and start all services
docker compose up --build
```

**Services:**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

On startup, the backend automatically:
1. Ingests Synthea FHIR data into database
2. Generates embeddings for patient notes (for RAG)

### Development Mode (Optional)

For faster frontend development with hot reload:

```bash
# Keep backend running via Docker
docker compose up db backend

# Run frontend locally for hot reload
cd web
npm install
npm run dev
```

Frontend will be available at http://localhost:5173 (Vite dev server).

### Useful Commands

```bash
# Run only specific service
docker compose up web --build

# View logs
docker compose logs -f backend

# Stop all services
docker compose down

# Reset database (clear all data)
docker compose down -v
```
