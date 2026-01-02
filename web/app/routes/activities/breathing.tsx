/**
 * Diaphragmatic Breathing activity page (fully interactive)
 */

import type { Route } from './+types/breathing';
import { useBreathingTimer, useActivity } from '~/lib/hooks';
import {
    ActivityLayout,
    BreathingCircle,
    TimerDisplay,
} from '~/components/activities';
import { Button, Card, LoadingSpinner } from '~/components/ui';

export function meta({ }: Route.MetaArgs) {
    return [
        { title: 'Diaphragmatic Breathing | Health Coach' },
        {
            name: 'description',
            content: 'Guided diaphragmatic breathing exercise for stress relief',
        },
    ];
}

export default function BreathingActivity() {
    const { activity, isLoading, error } = useActivity({ activityId: 'diaphragmatic-breathing' });

    const {
        phase,
        phaseProgress,
        phaseTimeRemaining,
        totalTimeRemaining,
        isRunning,
        isCompleted,
        start,
        pause,
        resume,
        stop,
        restart,
    } = useBreathingTimer({
        inhaleDuration: 4,
        exhaleDuration: 6,
        totalDuration: 240, // 4 minutes
    });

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
                <div className="w-24 h-24 rounded-full bg-linear-to-br from-green-400/20 to-yellow-500/20 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-12 h-12 text-green-400">
                        <path fillRule="evenodd"
                            d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm0 8.625a1.125 
1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25ZM15.375 12a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0ZM7.5 10.875a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z"
                            clipRule="evenodd" />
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
                {/* Breathing circle */}
                <BreathingCircle
                    phase={phase}
                    phaseProgress={phaseProgress}
                    phaseTimeRemaining={phaseTimeRemaining}
                />

                {/* Timer */}
                <TimerDisplay
                    totalTimeRemaining={totalTimeRemaining}
                    totalDuration={240}
                />

                {/* Controls */}
                <div className="flex gap-3">
                    {phase === 'idle' && !isCompleted && (
                        <Button onClick={start} size="lg">
                            Start Session
                        </Button>
                    )}

                    {isRunning && (
                        <>
                            <Button onClick={pause} variant="secondary" size="lg">
                                Pause
                            </Button>
                            <Button onClick={stop} variant="ghost" size="lg">
                                Stop
                            </Button>
                        </>
                    )}

                    {!isRunning && phase !== 'idle' && !isCompleted && (
                        <>
                            <Button onClick={resume} size="lg">
                                Resume
                            </Button>
                            <Button onClick={stop} variant="ghost" size="lg">
                                Stop
                            </Button>
                        </>
                    )}

                    {isCompleted && (
                        <Button onClick={restart} size="lg">
                            Restart Session
                        </Button>
                    )}
                </div>

                {/* Completion message */}
                {isCompleted && (
                    <Card variant="gradient" className="text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-linear-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="w-8 h-8 text-white"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M19.916 4.626a.75.75 0 0 1 .208 1.04l-9 13.5a.75.75 0 0 1-1.154.114l-6-6a.75.75 0 0 1 1.06-1.06l5.353 5.353 8.493-12.74a.75.75 0 0 1 1.04-.207Z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">
                            Session Complete!
                        </h3>
                        <p className="text-gray-400">
                            Great job! You've completed a 4-minute breathing session.
                        </p>
                    </Card>
                )}

                {/* Instructions from API */}
                <Card variant="glass" className="mt-4">
                    <h3 className="text-sm font-semibold text-white mb-2">Instructions</h3>
                    <p className="text-sm text-gray-400">{activity.instructions}</p>
                </Card>
            </div>
        </ActivityLayout>
    );
}
