/**
 * Patients hook for fetching patient list
 */

import { useState, useEffect, useCallback } from 'react';
import type { PatientInfo, PatientNote } from '~/types';
import { getPatients, getPatientsNotes } from '~/lib/api/client';

export function usePatients() {
    const [patients, setPatients] = useState<PatientInfo[]>([]);
    const [patientsNotes, setPatientsNotes] = useState<PatientNote[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPatients = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await getPatients();
            setPatients(response.patients);
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to fetch patients';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const fetchPatientsNotes = useCallback(async (patientId: string) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await getPatientsNotes(patientId);
            setPatientsNotes(response.patients_notes);
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to fetch patients';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPatients();
        fetchPatientsNotes('da902b82-2505-4d5c-6117-3627f9f0c76c')
    }, [fetchPatients]);

    return {
        patients,
        patientsNotes,
        isLoading,
        error,
        refetch: fetchPatients,
    };
}
