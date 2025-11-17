# Backend + Mobile Developer Task

Build a complete AI-assisted health coach system that allows patients to chat with AI and perform interactive wellness activities.

## Overview

Create a full-stack application with a React Native mobile frontend and Python FastAPI backend with AI integration, enabling patients to:
- Ask health-related questions and receive AI-generated answers
- Get AI-suggested activities from a predefined catalog
- Start and complete interactive wellness activities with dedicated screens

**Project Scaffolding:** Basic project structure has been set up for you:
- `backend/` - FastAPI backend with initial setup and dependencies
- `mobile/` - React Native Expo TypeScript mobile app with initial setup and dependencies

## Approach
- Treat the assignment as if you were building a production-ready full-stack application, following best practices.
- Pay attention to both application correctness (logic, data handling, edge cases) and user experience (UX).
- Use well-established and reliable libraries/packages for common tasks instead of re-implementing them.
- **You are encouraged to use AI coding assistants** (such as ChatGPT, Claude, Cursor, GitHub Copilot, etc.) to help with implementation, especially for building the interactive activity screens. We're interested in seeing how you leverage these tools effectively.

## Task Requirements

### 1. Mobile Application

**Tech Stack:**
- TypeScript
- React Native
- Expo

**Required Screens & Components:**

1. **Chat Screen**
   - Input field for patient questions
   - Display AI-generated answers
   - Show activity cards when AI suggests activities
   - "Start" button on each activity card to navigate to activity screen

2. **Activity Screens** (Three interactive screens, one per activity)
   - **Diaphragmatic Breathing with Extended Exhale**
     - Guided timer with inhale/exhale phases using 4s/6s cadence
     - Visual breath ring or bar animation expanding/contracting with phase
     - Start/Pause/Reset controls
     - Total session duration: 4 minutes (configurable)
     - Optional haptics at phase changes
     - Subtle sound cues (toggleable)
     - Display: Remaining session time, current phase, next phase cue
   
   - **Breathing Walk (Cadence 3:4)**
     - Step-based cadence prompt: "Inhale 3 steps", "Exhale 4 steps"
     - Metronome mode with step beep and phase change tones
     - Toggle sound/haptics
     - Pace helper: set approximate steps per minute
     - Outdoor mode hint and large text for glanceability
     - Display: Current phase, step count (optional manual tap to count), elapsed time
   
   - **Music Assisted Relaxation**
     - Embedded audio player for bundled sample or remote playlist URL
     - Play/Pause controls and volume slider
     - Optional slow breathing overlay (5-6 breaths/min cue)
     - Ambient background animation
     - Dark theme friendly
     - Display: Track title/duration (if available), session elapsed timer

**User Flow:**
1. Patient opens application → Chat screen is displayed
2. Patient types a question and submits → AI answer appears with optional activity suggestions
3. Patient clicks "Start" on an activity card → Navigates to activity-specific screen
4. Patient completes or exits activity → Returns to chat screen

**Implementation Notes:**
- Use React Navigation for screen navigation
- Create typed API client for backend communication
- Implement loading and error states
- Backend URL from env/config; in Docker Compose
- Ensure large touch targets, high contrast, and accessibility announcements

### 2. Backend API

**Tech Stack:**
- Python
- FastAPI web framework
- Pydantic for data validation
- OpenRouter API for AI integration

**Required API Endpoints:**

1. **POST /chat**
   - Input: `question` (string), `patient_id` (optional string)
   - Action: 
     - Call OpenRouter API to generate AI answer
     - Use prompts that enforce concise, safe, non-diagnostic guidance
     - Suggest 0-2 activities from the predefined catalog
     - Validate AI suggestions to known activity IDs
   - Output: `answer` (string), `suggested_activities` (array of activity objects)

2. **GET /activities**
   - Output: Full activity catalog (3 hardcoded activities)

**Activity Catalog (Hardcoded):**
- Diaphragmatic Breathing with Extended Exhale
  - Description: Focused breathing to reduce stress and anxiety, and enhance mindfulness.
  - Instructions: Inhale through nose 4s, exhale through nose or pursed lips 6s. Repeat for 4 minutes.
- Breathing Walk (Cadence 3:4)
  - Description: Easy walking to activate the parasympathetic nervous system and reduce stress.
  - Instructions: Inhale for 3 steps, exhale for 4 steps during easy walk.
- Music Assisted Relaxation
  - Description: Relaxing music to reduce stress and anxiety.
  - Instructions: Listen to slow tempo, no lyrics playlist or nature sounds while breathing slowly.

**Safety/Guardrails:**
- Avoid providing medical diagnosis
- Advise urgent care for emergency situations
- Gracefully handle invalid AI output

**Implementation Notes:**
- Store API key (`OPENROUTER_API_KEY`) in environment variables
- Enable CORS for mobile development
- Use Pydantic models for request/response validation

### 3. Docker Configuration

Provide Docker Compose configuration to run the complete application locally, including:
- Mobile application
- Backend API

The entire stack should be runnable with a single `docker compose up` command.

### 4. Bonus Challenge

*Feel free to include if time permits*

#### RAG Personalization

Implement personalization using a vector database to provide context-aware AI responses.

**Requirements:**
- Add vector database (pgvector/Qdrant) to docker-compose
- Store patient notes with metadata: `patient_id`, `source`, `timestamp`
- When `patient_id` is provided in `/chat`, retrieve top-k relevant notes
- Include retrieved notes as context for AI response
- Extend `/chat` response to report which note IDs were used

## Generating Synthetic Patient Data with Synthea

To support development and testing, you can generate realistic synthetic patient data using [Synthea](https://github.com/synthetichealth/synthea).

### Quick Start

Generate synthetic patient data using Docker:

```bash
# Generate 1 normal patient with FHIR and CSV output
docker run --rm -v "$PWD/synthea_output:/output" \
  synthetichealth/synthea:latest \
  -p 1 \
  --exporter.fhir.export=true \
  --exporter.csv.export=true

# Generate patients with multiple wellness-related conditions
docker run --rm -v "$PWD/synthea_output:/output" \
  synthetichealth/synthea:latest \
  -p 1 \
  -m metabolic_syndrome_disease \
  --exporter.fhir.export=true \
  --exporter.csv.export=true
```

The generated data will be in `./synthea_output/` with both FHIR JSON (`fhir/`) and CSV (`csv/`) formats.

### Documentation

For detailed configuration options, specific condition modules, and advanced usage, see the [Synthea documentation](https://github.com/synthetichealth/synthea/wiki).

## Deliverables
- Fork of this repository with the completed tasks
- Documentation of key architectural decisions
