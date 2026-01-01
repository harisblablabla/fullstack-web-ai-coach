/**
 * Breathing Walk activity page (basic)
 */

import type { Route } from './+types/walking';
import { useActivity } from '~/lib/hooks';
import { ActivityLayout } from '~/components/activities';
import { Card, Button, LoadingSpinner } from '~/components/ui';
import { useNavigate } from 'react-router';

export function meta({ }: Route.MetaArgs) {
    return [
        { title: 'Breathing Walk | Health Coach' },
        {
            name: 'description',
            content: 'Easy walking exercise with coordinated breathing',
        },
    ];
}

export default function WalkingActivity() {
    const navigate = useNavigate();
    const { activity, isLoading, error } = useActivity({ activityId: 'breathing-walk' });

    if (isLoading) {
        return (
            <ActivityLayout title="Loading..." description="">
                <div className="flex justify-center py-20">
                    <LoadingSpinner size="lg" />
                </div>
            </ActivityLayout>
        );
    }

    if (error || !activity) {
        return (
            <ActivityLayout title="Error" description="">
                <Card variant="glass" className="text-center">
                    <p className="text-red-400">Failed to load activity data</p>
                </Card>
            </ActivityLayout>
        );
    }

    return (
        <ActivityLayout
            title={activity.name}
            description={activity.description}
        >
            <div className="flex flex-col items-center gap-6">
                {/* Icon */}
                <div className="w-24 h-24 rounded-full bg-linear-to-br from-orange-400/20 to-amber-500/20 flex items-center justify-center">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-12 h-12 text-orange-400"
                    >
                        <path
                            fillRule="evenodd"
                            d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm4.28 10.28a.75.75 0 0 0 0-1.06l-3-3a.75.75 0 1 0-1.06 1.06l1.72 1.72H8.25a.75.75 0 0 0 0 1.5h5.69l-1.72 1.72a.75.75 0 1 0 1.06 1.06l3-3Z"
                            clipRule="evenodd"
                        />
                    </svg>
                </div>

                {/* Title */}
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-white mb-2">
                        {activity.name}
                    </h2>
                    <p className="text-gray-400 max-w-md">
                        {activity.description}
                    </p>
                </div>

                {/* Instructions card */}
                <Card variant="gradient" className="w-full">
                    <h3 className="text-lg font-semibold text-white mb-4">Instructions</h3>
                    <p className="text-gray-300">{activity.instructions}</p>
                </Card>

                {/* Tips */}
                <Card variant="glass" className="w-full">
                    <h3 className="text-sm font-semibold text-white mb-2">Tips</h3>
                    <ul className="text-sm text-gray-400 space-y-2">
                        <li>• Walk at an easy, comfortable pace</li>
                        <li>• Focus on the rhythm of your breathing and steps</li>
                        <li>• Try to walk for at least 10-15 minutes</li>
                        <li>• Choose a quiet, peaceful route if possible</li>
                    </ul>
                </Card>

                {/* Back button */}
                <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => navigate('/')}
                    className="mt-4"
                >
                    Back to Chat
                </Button>
            </div>
        </ActivityLayout>
    );
}
