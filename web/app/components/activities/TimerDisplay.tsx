/**
 * Timer display component
 */

interface TimerDisplayProps {
    totalTimeRemaining: number;
    totalDuration: number;
}

export function TimerDisplay({
    totalTimeRemaining,
    totalDuration,
}: TimerDisplayProps) {
    const minutes = Math.floor(totalTimeRemaining / 60);
    const seconds = Math.floor(totalTimeRemaining % 60);

    const progress = 1 - totalTimeRemaining / totalDuration;

    return (
        <div className="w-full max-w-xs">
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Session Progress</span>
                <span className="text-lg font-mono text-white">
                    {minutes}:{seconds.toString().padStart(2, '0')}
                </span>
            </div>
            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-100"
                    style={{ width: `${progress * 100}%` }}
                />
            </div>
        </div>
    );
}
