/**
 * Chat input component
 */

import { useState, useRef, type FormEvent, type KeyboardEvent } from 'react';
import { cn } from '~/lib/utils/cn';

interface ChatInputProps {
    onSend: (message: string) => void;
    disabled?: boolean;
    placeholder?: string;
}

export function ChatInput({
    onSend,
    disabled = false,
    placeholder = 'Type your health question...',
}: ChatInputProps) {
    const [message, setMessage] = useState('');
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const handleSubmit = (e?: FormEvent) => {
        e?.preventDefault();
        const trimmedMessage = message.trim();
        if (!trimmedMessage || disabled) return;

        onSend(trimmedMessage);
        setMessage('');
        inputRef.current?.focus();
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <form onSubmit={handleSubmit} className="relative">
            <div className="relative flex items-end gap-3 p-4 bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl">
                <textarea
                    ref={inputRef}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    disabled={disabled}
                    rows={1}
                    className={cn(
                        'flex-1 resize-none bg-transparent text-white placeholder-slate-400',
                        'focus:outline-none min-h-[44px] max-h-[120px] py-2',
                        'disabled:opacity-50'
                    )}
                    style={{ height: 'auto' }}
                    aria-label="Chat message input"
                />
                <button
                    type="submit"
                    disabled={disabled || !message.trim()}
                    className={cn(
                        'flex-shrink-0 w-11 h-11 rounded-xl',
                        'bg-gradient-to-r from-indigo-500 to-purple-600',
                        'flex items-center justify-center',
                        'transition-all duration-200',
                        'hover:from-indigo-600 hover:to-purple-700 hover:shadow-lg',
                        'disabled:opacity-50 disabled:cursor-not-allowed',
                        'focus:outline-none focus:ring-2 focus:ring-indigo-500/50'
                    )}
                    aria-label="Send message"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-5 h-5 text-white"
                    >
                        <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
                    </svg>
                </button>
            </div>
        </form>
    );
}
