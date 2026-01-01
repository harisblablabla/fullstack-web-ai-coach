/**
 * Patients hook for fetching patient list
 */

import { useState, useEffect, useCallback } from 'react';
import type { PatientInfo } from '~/types';
import { getPatients } from '~/lib/api/client';

export function usePatients() {
    const [patients, setPatients] = useState<PatientInfo[]>([]);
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

    useEffect(() => {
        fetchPatients();
    }, [fetchPatients]);

    return {
        patients,
        isLoading,
        error,
        refetch: fetchPatients,
    };
}
