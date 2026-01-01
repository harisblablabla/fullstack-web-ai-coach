/**
 * Hook for fetching activity data from API
 */

import { useState, useEffect } from 'react';
import type { Activity } from '~/types';
import { getActivity } from '~/lib/api/client';

interface UseActivityOptions {
    activityId: string;
}

export function useActivity({ activityId }: UseActivityOptions) {
    const [activity, setActivity] = useState<Activity | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchActivity() {
            setIsLoading(true);
            setError(null);

            try {
                const data = await getActivity(activityId);
                setActivity(data);
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Failed to fetch activity';
                setError(errorMessage);
            } finally {
                setIsLoading(false);
            }
        }

        fetchActivity();
    }, [activityId]);

    return { activity, isLoading, error };
}
