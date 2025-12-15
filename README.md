# Fullstack Developer Task

Build a complete AI-assisted health coach system that allows patients to chat with AI and perform interactive wellness activities.

## Overview

Create a full-stack application with either a React Native mobile frontend OR a React web frontend and Python FastAPI backend with AI integration, enabling patients to:
- Ask health-related questions and receive AI-generated answers
- Get AI-suggested activities from a predefined catalog
- Start and complete interactive wellness activities with dedicated screens

**Project Scaffolding:** Basic project structure has been set up for you:
- `backend/` - FastAPI backend with initial setup and dependencies
- `mobile/` - React Native Expo TypeScript mobile app with initial setup and dependencies
- `web/` - React Router v7 + Vite + TailwindCSS web app with initial setup and dependencies

**Choose either mobile/ OR web/ for your frontend implementation** (implement only one).

## Approach
- Treat the assignment as if you were building a production-ready full-stack application, following best practices.
- Pay attention to both application correctness (logic, data handling, edge cases) and user experience (UX).
- Use well-established and reliable libraries/packages for common tasks instead of re-implementing them.
- **You are encouraged to use AI coding assistants** (such as ChatGPT, Claude, Cursor, GitHub Copilot, etc.) to help with implementation, especially for building the interactive activity screens. We're interested in seeing how you leverage these tools effectively.

## Choose Your Frontend Path

Select the frontend option that best matches your experience:

**Option A: Mobile Application (React Native + Expo)**
- For candidates experienced with mobile development
- React Native with Expo and TypeScript
- Native mobile experience with React Navigation

**Option B: Web Application (React Router + Vite)**
- For candidates more comfortable with web development  
- React Router v7 with TypeScript, Vite, and TailwindCSS
- Modern full-stack web application with SSR capabilities

**Both options require:**
- Implementing the same backend API
- One fully interactive activity implementation on the frontend
- Basic/fallback screens for the other two activities
- Docker configuration for the complete stack

## Task Requirements

### 1. Frontend Application (Choose Option A or B)

#### Option A: Mobile Application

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

2. **Activity Screens**
   - **One Fully Interactive Activity**: Choose ONE of the three activities to implement with full interactivity:
     - **Diaphragmatic Breathing**: Animated breathing circle that expands/contracts with the breath phases, countdown timer showing 4s inhale / 6s exhale phases, 4-minute session timer, start/pause/stop controls
     - **Breathing Walk**: Visual step counter with inhale (3 steps) / exhale (4 steps) indicators, pace guidance, mock step counting or device integration
     - **Music Assisted Relaxation**: Embedded audio player with play/pause controls, volume control, track selection from a small playlist, optional visualization
   - **Basic Activity Screens**: For the other two activities, create simple screens that display the activity name, description, and instructions only (no advanced interactivity)

**User Flow:**
1. Patient opens application → Chat screen is displayed
2. Patient types a question and submits → AI answer appears with optional activity suggestions
3. Patient clicks "Start" on an activity card → Navigates to activity-specific screen
4. Patient completes or exits activity → Returns to chat screen

**Implementation Notes:**
- Use React Navigation for screen navigation
- Create typed API client for backend communication
- Implement loading and error states
- Backend URL from env/config
- Ensure large touch targets, high contrast, and accessibility announcements

#### Option B: Web Application

**Tech Stack:**
- TypeScript
- React Router v7
- Vite
- TailwindCSS v4

**Required Screens & Components:**

1. **Chat Screen**
   - Input field for patient questions
   - Display AI-generated answers
   - Show activity cards when AI suggests activities
   - "Start" button on each activity card to navigate to activity screen

2. **Activity Screens**
   - **One Fully Interactive Activity**: Choose ONE of the three activities to implement with full interactivity:
     - **Diaphragmatic Breathing**: Animated breathing circle that expands/contracts with the breath phases, countdown timer showing 4s inhale / 6s exhale phases, 4-minute session timer, start/pause/stop controls
     - **Breathing Walk**: Visual step counter with inhale (3 steps) / exhale (4 steps) indicators, pace guidance, mock step counting
     - **Music Assisted Relaxation**: Embedded audio player with play/pause controls, volume control, track selection from a small playlist, optional visualization
   - **Basic Activity Screens**: For the other two activities, create simple screens that display the activity name, description, and instructions only (no advanced interactivity)

**User Flow:**
1. Patient opens application → Chat screen is displayed
2. Patient types a question and submits → AI answer appears with optional activity suggestions
3. Patient clicks "Start" on an activity card → Navigates to activity-specific screen
4. Patient completes or exits activity → Returns to chat screen

**Implementation Notes:**
- Responsive design with mobile-first approach
- Use React Router v7 for navigation
- TailwindCSS v4 for styling
- Create typed API client for backend communication
- Implement loading and error states
- Backend URL from .env file (use Vite's import.meta.env)
- Ensure accessibility with semantic HTML and ARIA labels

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
- **Diaphragmatic Breathing with Extended Exhale**
  - Description: Focused breathing to reduce stress and anxiety, and enhance mindfulness.
  - Instructions: Inhale through nose 4s, exhale through nose or pursed lips 6s. Repeat for 4 minutes.
- **Breathing Walk (Cadence 3:4)**
  - Description: Easy walking to activate the parasympathetic nervous system and reduce stress.
  - Instructions: Inhale for 3 steps, exhale for 4 steps during easy walk.
- **Music Assisted Relaxation**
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
- Frontend application (mobile OR web, depending on your chosen option)
- Backend API

The entire stack should be runnable with a single `docker compose up` command.

**Note:** You must implement Dockerfiles for:
- Your chosen frontend (`mobile/Dockerfile` OR `web/Dockerfile`)
- Backend API (`backend/Dockerfile`)
- Docker Compose configuration (`docker-compose.yml`)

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

To support development and testing, generate medically accurate synthetic patient data using [Synthea](https://github.com/synthetichealth/synthea). Synthea creates realistic patient records following the HL7 FHIR standard, which should be used by the application to provide contextually relevant health coaching based on patient medical history and conditions.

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
- Your chosen frontend option (implement either mobile/ OR web/)
- One fully implemented interactive activity on the frontend
- Basic activity screens for the other two activities
- Implemented Dockerfiles for backend and your chosen frontend
- Docker Compose configuration for the complete stack
- Documentation of key architectural decisions
