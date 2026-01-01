/**
 * Message bubble component
 */

import { cn } from '~/lib/utils/cn';
import { LoadingSpinner } from '~/components/ui/LoadingSpinner';

interface MessageBubbleProps {
    role: 'user' | 'assistant';
    content: string;
    isLoading?: boolean;
    children?: React.ReactNode;
}

export function MessageBubble({
    role,
    content,
    isLoading = false,
    children,
}: MessageBubbleProps) {
    const isUser = role === 'user';

    return (
        <div
            className={cn(
                'flex w-full',
                isUser ? 'justify-end' : 'justify-start'
            )}
        >
            <div
                className={cn(
                    'max-w-[85%] rounded-2xl px-4 py-3',
                    isUser
                        ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-br-sm'
                        : 'bg-slate-800/80 text-gray-100 border border-slate-700/50 rounded-bl-sm'
                )}
            >
                {isLoading ? (
                    <div className="flex items-center gap-2 py-1">
                        <LoadingSpinner size="sm" />
                        <span className="text-sm text-gray-400">Thinking...</span>
                    </div>
                ) : (
                    <>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                            {content}
                        </p>
                        {children}
                    </>
                )}
            </div>
        </div>
    );
}
