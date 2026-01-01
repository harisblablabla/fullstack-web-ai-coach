/**
 * Chat type definitions matching backend schemas
 */

import type { SuggestedActivity } from './activity';

export interface ChatRequest {
    question: string;
    patient_id?: string;
}

export interface ChatResponse {
    answer: string;
    suggested_activities: SuggestedActivity[];
    context_notes_used?: string[];
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    suggestedActivities?: SuggestedActivity[];
    timestamp: Date;
    isLoading?: boolean;
}
