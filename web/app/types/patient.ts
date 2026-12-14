/**
 * Patient type definitions for RAG personalization
 */

export interface PatientInfo {
    id: string;
    name: string;
    birth_date?: string;
    gender?: string;
}

export interface PatientsResponse {
    patients: PatientInfo[];
}

export interface PatientNote {
    id: string;
    patient_id: string;
    content: string;
    created_at: string;
    updated_at: string;
}

export interface PatientsNotesResponse {
    patients_notes: PatientNote[];
}
