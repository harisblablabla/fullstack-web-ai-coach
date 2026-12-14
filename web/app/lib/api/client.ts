/**
 * Typed API client for the Health Coach backend
 */

import type {
    Activity,
    ChatRequest,
    ChatResponse,
    PatientsNotesResponse,
    PatientsResponse,
} from '~/types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class ApiError extends Error {
    constructor(
        message: string,
        public status: number,
        public data?: unknown
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

async function fetchApi<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const url = `${API_URL}${endpoint}`;

    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new ApiError(
            errorData?.detail || `HTTP error ${response.status}`,
            response.status,
            errorData
        );
    }

    return response.json();
}

/**
 * Get a single activity by ID
 */
export async function getActivity(activityId: string): Promise<Activity> {
    return fetchApi(`/activities/${activityId}`);
}

/**
 * Send a chat message
 */
export async function sendChatMessage(
    request: ChatRequest
): Promise<ChatResponse> {
    return fetchApi('/chat', {
        method: 'POST',
        body: JSON.stringify(request),
    });
}

/**
 * Get all patients for RAG personalization
 */
export async function getPatients(): Promise<PatientsResponse> {
    return fetchApi('/patients');
}

// get all patients notes
export async function getPatientsNotes(patientId: string): Promise<PatientsNotesResponse> {
    return fetchApi(`/patients/${patientId}/notes`);
}

export { ApiError };
