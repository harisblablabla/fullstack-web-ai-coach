# Take‑Home Assessment: Backend + Mobile App (AI‑assisted Health Coach)
Build a small, production‑minded system across backend (FastAPI, Python) and mobile (React Native, Expo, TypeScript) with AI integration and structured outputs.

All services must be runnable via a single docker compose up.

## Overview
Implement a minimal health coach where patients can:
- Ask questions and receive AI‑generated answers.
- Get AI‑suggested activities from a predefined catalog.
- Start activities in the app, each with its own interactive screen tailored to that activity.

You will implement:
- FastAPI backend with OpenAI integration and Pydantic models.
- React Native (Expo) mobile app with TypeScript consuming the backend.

Optional/Bonus:
- RAG personalization via a vector database.

## Activity Catalog
Hardcode on the backend:
- Diaphragmatic Breathing with Extended Exhale
  - Description: Focused breathing to reduce stress and anxiety, and enhance mindfulness.
  - How to: Inhale through nose 4s, exhale through nose or pursed lips 6s. Repeat for 4 minutes.
- Breathing Walk (Cadence 3:4)
  - Description: Easy walking to activate the parasympathetic nervous system and reduce stress.
  - How to: Inhale for 3 steps, exhale for 4 steps during easy walk.
- Music Assisted Relaxation
  - Description: Relaxing music to reduce stress and anxiety.
  - How to: Listen to slow tempo, no lyrics playlist or nature sounds while breathing slowly.

## Functional Requirements

### Backend (Python, FastAPI)
- Endpoints
  - POST /chat
  - Request: patient question and optional patient_id.
  - Response: AI answer and optional suggested_activities array.
- GET /activities
  - Response: the full activity catalog.
  - AI Integration
  - Use Open Router API to generate the answer and suggest 0-2 activities from the catalog.
  - Use prompts that enforce concise, safe, non‑diagnostic guidance and select only from the catalog.
- Structured Validation
  - Validate and constrain AI suggestions to known activity ids; gracefully handle invalid AI output.
- Safety/Guardrails
  - Avoid diagnosis; advise urgent care for emergencies.
- Config/Security
  - Secrets via env vars (`OPENROUTER_API_KEY`). Minimal CORS for mobile dev.
- Containerization
  - Dockerfile; runs under docker compose.

### Mobile App (React Native, Expo, TypeScript)
- Chat Screen
  - Input for question; calls POST /chat; shows answer.
  - If suggestions present, render Activity Cards (name, description, Start button).
- Activity Cards
  - Tapping Start navigates to an interactive, activity‑specific screen.
- Interactive Activity Screens (one per activity)
  - Diaphragmatic Breathing with Extended Exhale
    - Features:
      - Guided timer with inhale/exhale phases using the 4s/6s cadence.
      - Visual breath ring or bar animation expanding/contracting with phase.
      - Start/Pause/Reset controls; total session duration target 4 minutes (configurable).
      - Optional haptics at phase changes; subtle sound cues (toggleable).
    - Data shown:
      - Remaining session time, current phase, next phase cue.
  - Breathing Walk (Cadence 3:4)
    - Features:
      - Step‑based cadence prompt: "Inhale 3 steps", "Exhale 4 steps".
      - Metronome mode with step beep and phase change tones; toggle sound/haptics.
      - Pace helper: set approximate steps per minute; screen computes phase durations.
      - Outdoor mode hint and large text for glanceability; lock‑friendly UI.
    - Data shown:
      - Current phase, step count (optional manual tap to count), elapsed time.
- Music Assisted Relaxation
  - Features:
    - Embedded simple audio player for a bundled sample or remote playlist URL.
    - Play/Pause, volume slider, and optional slow breathing overlay (e.g., 5-6 breaths/min cue).
    - Ambient background animation; dark theme friendly.
  - Data shown:
    - Track title/duration (if available), session elapsed timer.
- Networking
  - Typed client to call backend; loading and error states.
- State/Navigation
  - React Navigation stack; pass the selected activity data to its specific screen.
- Configuration
  - Backend URL from env/config; in compose, use <http://backend:8000>.
- Accessibility/UX
  - Large touch targets; high contrast; announcements for timers and phase changes.

## Optional/Bonus: RAG Personalization
Goal: Personalize answers using prior patient notes.

Requirements:
- Store notes with metadata: patient_id, source, timestamp.
- In /chat, when patient_id is provided, retrieve top‑k relevant notes and include them as context.

API additions:
- Extend /chat to report which note ids were used.