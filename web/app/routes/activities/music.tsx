/**
 * Music Assisted Relaxation activity page (basic)
 */

import type { Route } from './+types/music';
import { useActivity } from '~/lib/hooks';
import { ActivityLayout } from '~/components/activities';
import { Card, Button, LoadingSpinner } from '~/components/ui';
import { useNavigate } from 'react-router';

export function meta({ }: Route.MetaArgs) {
    return [
        { title: 'Music Relaxation | Health Coach' },
        {
            name: 'description',
            content: 'Relaxing music to reduce stress and anxiety',
        },
    ];
}

export default function MusicActivity() {
    const navigate = useNavigate();
    const { activity, isLoading, error } = useActivity({ activityId: 'music-relaxation' });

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
                <div className="w-24 h-24 rounded-full bg-linear-to-br from-pink-400/20 to-rose-500/20 flex items-center justify-center">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-12 h-12 text-pink-400"
                    >
                        <path
                            fillRule="evenodd"
                            d="M19.952 1.651a.75.75 0 0 1 .298.599V16.303a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.403-4.909l2.311-.66a1.5 1.5 0 0 0 1.088-1.442V6.994l-9 2.572v9.737a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.402-4.909l2.31-.66a1.5 1.5 0 0 0 1.088-1.442V5.25a.75.75 0 0 1 .544-.721l10.5-3a.75.75 0 0 1 .658.122Z"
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

                {/* Recommended music */}
                <Card variant="glass" className="w-full">
                    <h3 className="text-sm font-semibold text-white mb-3">Recommended Music Types</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-slate-800/50 rounded-lg text-center">
                            <span className="text-2xl mb-1 block">🎹</span>
                            <span className="text-sm text-gray-300">Ambient Piano</span>
                        </div>
                        <div className="p-3 bg-slate-800/50 rounded-lg text-center">
                            <span className="text-2xl mb-1 block">🌊</span>
                            <span className="text-sm text-gray-300">Ocean Waves</span>
                        </div>
                        <div className="p-3 bg-slate-800/50 rounded-lg text-center">
                            <span className="text-2xl mb-1 block">🌲</span>
                            <span className="text-sm text-gray-300">Forest Sounds</span>
                        </div>
                        <div className="p-3 bg-slate-800/50 rounded-lg text-center">
                            <span className="text-2xl mb-1 block">🧘</span>
                            <span className="text-sm text-gray-300">Meditation Music</span>
                        </div>
                    </div>
                </Card>

                {/* Tips */}
                <Card variant="glass" className="w-full">
                    <h3 className="text-sm font-semibold text-white mb-2">Tips</h3>
                    <ul className="text-sm text-gray-400 space-y-2">
                        <li>• Keep the volume at a comfortable level</li>
                        <li>• Try to listen for at least 10-15 minutes</li>
                        <li>• Close your eyes to enhance relaxation</li>
                        <li>• Use headphones for a more immersive experience</li>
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
