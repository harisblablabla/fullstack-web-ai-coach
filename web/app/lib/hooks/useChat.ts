/**
 * Chat hook for managing chat state and API interactions
 */

import { useState, useCallback } from 'react';
import type { ChatMessage, SuggestedActivity } from '~/types';
import { sendChatMessage } from '~/lib/api/client';

function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

interface UseChatOptions {
    patientId?: string;
}

export function useChat(options: UseChatOptions = {}) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendMessage = useCallback(async (question: string) => {
        if (!question.trim()) return;

        // Add user message
        const userMessage: ChatMessage = {
            id: generateId(),
            role: 'user',
            content: question,
            timestamp: new Date(),
        };

        // Add placeholder for assistant message
        const assistantPlaceholder: ChatMessage = {
            id: generateId(),
            role: 'assistant',
            content: '',
            timestamp: new Date(),
            isLoading: true,
        };

        setMessages((prev) => [...prev, userMessage, assistantPlaceholder]);
        setIsLoading(true);
        setError(null);

        try {
            const response = await sendChatMessage({
                question,
                patient_id: options.patientId,
            });

            // Replace placeholder with actual response
            const assistantMessage: ChatMessage = {
                id: assistantPlaceholder.id,
                role: 'assistant',
                content: response.answer,
                suggestedActivities: response.suggested_activities,
                timestamp: new Date(),
            };

            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === assistantPlaceholder.id ? assistantMessage : msg
                )
            );
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to send message';
            setError(errorMessage);

            // Remove the placeholder on error
            setMessages((prev) =>
                prev.filter((msg) => msg.id !== assistantPlaceholder.id)
            );
        } finally {
            setIsLoading(false);
        }
    }, [options.patientId]);

    const clearMessages = useCallback(() => {
        setMessages([]);
        setError(null);
    }, []);

    return {
        messages,
        isLoading,
        error,
        sendMessage,
        clearMessages,
    };
}
