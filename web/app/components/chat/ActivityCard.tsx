/**
 * Activity card component for suggested activities
 */

import { useNavigate } from 'react-router';
import type { SuggestedActivity } from '~/types';
import { cn } from '~/lib/utils/cn';

interface ActivityCardProps {
    activity: SuggestedActivity;
}

const activityIcons: Record<string, React.ReactNode> = {
    'diaphragmatic-breathing': (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-6 h-6"
        >
            <path
                fillRule="evenodd"
                d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm0 8.625a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25ZM15.375 12a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0ZM7.5 10.875a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z"
                clipRule="evenodd"
            />
        </svg>
    ),
    'breathing-walk': (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-6 h-6"
        >
            <path
                fillRule="evenodd"
                d="M10.5 3.798v5.02a3 3 0 0 1-.879 2.121l-2.377 2.377a9.845 9.845 0 0 1 5.091 1.013 8.315 8.315 0 0 0 5.713.636l.285-.071-3.954-3.955a3 3 0 0 1-.879-2.121V3.798a3 3 0 1 0-3 0ZM12 1.5a1.5 1.5 0 0 0-1.5 1.5v5.019a1.5 1.5 0 0 0 .44 1.06l5.83 5.83a.75.75 0 0 0 .988.054 9.818 9.818 0 0 1-5.813-.925 8.318 8.318 0 0 0-4.98-.852l-.225.037a.75.75 0 0 0-.463 1.166l2.655 4.428a.75.75 0 0 0 1.172.141l2.26-2.26a.75.75 0 0 1 1.06 1.06l-2.26 2.26a2.25 2.25 0 0 1-3.516-.424l-2.655-4.428a2.25 2.25 0 0 1 1.393-3.496l.225-.038a6.852 6.852 0 0 1 1.063-.063l-1.86-1.862a1.5 1.5 0 0 0-1.06-.439H1.5a.75.75 0 0 1 0-1.5h3.288a3 3 0 0 1 2.121.879l.256.256A3 3 0 0 1 12 3v-.75A.75.75 0 0 1 12 1.5Z"
                clipRule="evenodd"
            />
        </svg>
    ),
    'music-relaxation': (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-6 h-6"
        >
            <path
                fillRule="evenodd"
                d="M19.952 1.651a.75.75 0 0 1 .298.599V16.303a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.403-4.909l2.311-.66a1.5 1.5 0 0 0 1.088-1.442V6.994l-9 2.572v9.737a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.402-4.909l2.31-.66a1.5 1.5 0 0 0 1.088-1.442V5.25a.75.75 0 0 1 .544-.721l10.5-3a.75.75 0 0 1 .658.122Z"
                clipRule="evenodd"
            />
        </svg>
    ),
};

const activityRoutes: Record<string, string> = {
    'diaphragmatic-breathing': '/activities/breathing',
    'breathing-walk': '/activities/walking',
    'music-relaxation': '/activities/music',
};

export function ActivityCard({ activity }: ActivityCardProps) {
    const navigate = useNavigate();

    const handleStart = () => {
        const route = activityRoutes[activity.id];
        if (route) {
            navigate(route);
        }
    };

    return (
        <div className="mt-3 p-4 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-xl">
            <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                    {activityIcons[activity.id] || activityIcons['diaphragmatic-breathing']}
                </div>
                <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-white truncate">
                        {activity.name}
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                        {activity.relevance_reason}
                    </p>
                </div>
            </div>
            <button
                onClick={handleStart}
                className={cn(
                    'mt-3 w-full py-2 px-4 rounded-lg text-sm font-medium',
                    'bg-gradient-to-r from-indigo-500 to-purple-600 text-white',
                    'hover:from-indigo-600 hover:to-purple-700',
                    'transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500/50'
                )}
            >
                Start Activity
            </button>
        </div>
    );
}
