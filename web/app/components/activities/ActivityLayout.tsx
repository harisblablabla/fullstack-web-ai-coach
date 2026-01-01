/**
 * Activity layout component (shared wrapper for activity pages)
 */

import { useNavigate } from 'react-router';
import { cn } from '~/lib/utils/cn';

interface ActivityLayoutProps {
    title: string;
    description?: string;
    children: React.ReactNode;
}

export function ActivityLayout({
    title,
    description,
    children,
}: ActivityLayoutProps) {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            {/* Header */}
            <header className="sticky top-0 z-10 bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/50">
                <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-4">
                    <button
                        onClick={() => navigate('/')}
                        className={cn(
                            'w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center',
                            'hover:bg-slate-700/50 transition-colors',
                            'focus:outline-none focus:ring-2 focus:ring-indigo-500/50'
                        )}
                        aria-label="Back to chat"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="w-5 h-5 text-gray-400"
                        >
                            <path
                                fillRule="evenodd"
                                d="M7.72 12.53a.75.75 0 0 1 0-1.06l7.5-7.5a.75.75 0 1 1 1.06 1.06L9.31 12l6.97 6.97a.75.75 0 1 1-1.06 1.06l-7.5-7.5Z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </button>
                    <div className="flex-1">
                        <h1 className="text-lg font-semibold text-white truncate">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-sm text-gray-400 truncate">{description}</p>
                        )}
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="max-w-lg mx-auto px-4 py-8">{children}</main>
        </div>
    );
}
