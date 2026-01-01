/**
 * Breathing circle animation component
 */

import { cn } from '~/lib/utils/cn';
import type { BreathPhase } from '~/lib/hooks/useBreathingTimer';

interface BreathingCircleProps {
    phase: BreathPhase;
    phaseProgress: number;
    phaseTimeRemaining: number;
}

export function BreathingCircle({
    phase,
    phaseProgress,
    phaseTimeRemaining,
}: BreathingCircleProps) {
    // Scale from 0.6 to 1.0 based on breathing phase
    const getScale = () => {
        if (phase === 'idle') return 0.6;
        if (phase === 'inhale') return 0.6 + 0.4 * phaseProgress;
        return 1.0 - 0.4 * phaseProgress; // exhale
    };

    const scale = getScale();

    const phaseColors = {
        idle: 'from-slate-500 to-slate-600',
        inhale: 'from-emerald-400 to-teal-500',
        exhale: 'from-blue-400 to-indigo-500',
    };

    const phaseGlows = {
        idle: 'shadow-slate-500/30',
        inhale: 'shadow-emerald-500/50',
        exhale: 'shadow-blue-500/50',
    };

    const phaseText = {
        idle: 'Ready',
        inhale: 'Inhale',
        exhale: 'Exhale',
    };

    return (
        <div className="relative flex items-center justify-center w-64 h-64 sm:w-80 sm:h-80">
            {/* Outer glow ring */}
            <div
                className={cn(
                    'absolute inset-0 rounded-full opacity-30 blur-xl transition-all duration-300',
                    `bg-gradient-to-br ${phaseColors[phase]}`
                )}
                style={{
                    transform: `scale(${scale * 1.2})`,
                }}
            />

            {/* Main breathing circle */}
            <div
                className={cn(
                    'relative rounded-full transition-all duration-100 ease-out',
                    `bg-gradient-to-br ${phaseColors[phase]}`,
                    `shadow-2xl ${phaseGlows[phase]}`
                )}
                style={{
                    width: '100%',
                    height: '100%',
                    transform: `scale(${scale})`,
                }}
            >
                {/* Inner content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl sm:text-3xl font-bold text-white uppercase tracking-wider">
                        {phaseText[phase]}
                    </span>
                    {phase !== 'idle' && (
                        <span className="text-5xl sm:text-6xl font-light text-white mt-2">
                            {phaseTimeRemaining}
                        </span>
                    )}
                </div>

                {/* Ripple effect for active phases */}
                {phase !== 'idle' && (
                    <div
                        className={cn(
                            'absolute inset-0 rounded-full animate-ping opacity-20',
                            `bg-gradient-to-br ${phaseColors[phase]}`
                        )}
                        style={{ animationDuration: '2s' }}
                    />
                )}
            </div>
        </div>
    );
}
