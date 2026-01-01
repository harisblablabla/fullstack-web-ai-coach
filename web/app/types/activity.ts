/**
 * Activity type definitions matching backend schemas
 */

export type ActivityType = 'breathing' | 'walking' | 'audio';

export interface Activity {
    id: string;
    name: string;
    description: string;
    instructions: string;
    duration_minutes: number | null;
    type: ActivityType;
}

export interface SuggestedActivity {
    id: string;
    name: string;
    description: string;
    relevance_reason: string;
}
