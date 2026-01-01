/**
 * Breathing timer hook for Diaphragmatic Breathing activity
 */

import { useState, useCallback, useRef, useEffect } from 'react';

export type BreathPhase = 'idle' | 'inhale' | 'exhale';

interface UseBreathingTimerOptions {
    inhaleDuration?: number; // seconds
    exhaleDuration?: number; // seconds
    totalDuration?: number; // seconds
    onComplete?: () => void;
}

export function useBreathingTimer(options: UseBreathingTimerOptions = {}) {
    const {
        inhaleDuration = 4,
        exhaleDuration = 6,
        totalDuration = 240, // 4 minutes
        onComplete,
    } = options;

    const [phase, setPhase] = useState<BreathPhase>('idle');
    const [phaseTimeRemaining, setPhaseTimeRemaining] = useState(inhaleDuration);
    const [totalTimeRemaining, setTotalTimeRemaining] = useState(totalDuration);
    const [isRunning, setIsRunning] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);

    const intervalRef = useRef<number | null>(null);
    const lastTickRef = useRef<number>(0);

    // Use refs to track current values for the interval callback
    const phaseRef = useRef<BreathPhase>('idle');
    const phaseTimeRef = useRef(inhaleDuration);
    const totalTimeRef = useRef(totalDuration);

    const clearTimer = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    const tick = useCallback(() => {
        const now = Date.now();
        const elapsed = (now - lastTickRef.current) / 1000;
        lastTickRef.current = now;

        // Update total time
        totalTimeRef.current = Math.max(0, totalTimeRef.current - elapsed);
        setTotalTimeRemaining(totalTimeRef.current);

        if (totalTimeRef.current <= 0) {
            setIsCompleted(true);
            setIsRunning(false);
            phaseRef.current = 'idle';
            setPhase('idle');
            clearTimer();
            onComplete?.();
            return;
        }

        // Update phase time
        phaseTimeRef.current = phaseTimeRef.current - elapsed;

        if (phaseTimeRef.current <= 0) {
            // Switch phase
            if (phaseRef.current === 'inhale') {
                phaseRef.current = 'exhale';
                phaseTimeRef.current = exhaleDuration;
            } else {
                phaseRef.current = 'inhale';
                phaseTimeRef.current = inhaleDuration;
            }
            setPhase(phaseRef.current);
        }

        setPhaseTimeRemaining(phaseTimeRef.current);
    }, [inhaleDuration, exhaleDuration, clearTimer, onComplete]);

    const start = useCallback(() => {
        if (isCompleted) {
            // Reset if completed
            totalTimeRef.current = totalDuration;
            setTotalTimeRemaining(totalDuration);
            setIsCompleted(false);
        }

        phaseRef.current = 'inhale';
        phaseTimeRef.current = inhaleDuration;
        setPhase('inhale');
        setPhaseTimeRemaining(inhaleDuration);
        setIsRunning(true);
        lastTickRef.current = Date.now();

        clearTimer();
        intervalRef.current = window.setInterval(tick, 100);
    }, [inhaleDuration, totalDuration, isCompleted, clearTimer, tick]);

    const pause = useCallback(() => {
        setIsRunning(false);
        clearTimer();
    }, [clearTimer]);

    const resume = useCallback(() => {
        if (!isCompleted && phaseRef.current !== 'idle') {
            setIsRunning(true);
            lastTickRef.current = Date.now();
            clearTimer();
            intervalRef.current = window.setInterval(tick, 100);
        }
    }, [isCompleted, clearTimer, tick]);

    const stop = useCallback(() => {
        setIsRunning(false);
        phaseRef.current = 'idle';
        phaseTimeRef.current = inhaleDuration;
        totalTimeRef.current = totalDuration;
        setPhase('idle');
        setPhaseTimeRemaining(inhaleDuration);
        setTotalTimeRemaining(totalDuration);
        setIsCompleted(false);
        clearTimer();
    }, [inhaleDuration, totalDuration, clearTimer]);

    const restart = useCallback(() => {
        stop();
        setTimeout(start, 0);
    }, [stop, start]);

    // Cleanup on unmount
    useEffect(() => {
        return clearTimer;
    }, [clearTimer]);

    // Calculate progress
    const phaseProgress = phase === 'idle'
        ? 0
        : phase === 'inhale'
            ? 1 - (phaseTimeRemaining / inhaleDuration)
            : 1 - (phaseTimeRemaining / exhaleDuration);

    const totalProgress = 1 - (totalTimeRemaining / totalDuration);

    return {
        phase,
        phaseTimeRemaining: Math.ceil(phaseTimeRemaining),
        totalTimeRemaining: Math.ceil(totalTimeRemaining),
        phaseProgress,
        totalProgress,
        isRunning,
        isCompleted,
        start,
        pause,
        resume,
        stop,
        restart,
    };
}

