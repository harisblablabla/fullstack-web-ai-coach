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
