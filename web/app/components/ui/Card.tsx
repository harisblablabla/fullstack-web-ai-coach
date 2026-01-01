/**
 * Card component
 */

import { cn } from '~/lib/utils/cn';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    variant?: 'default' | 'gradient' | 'glass';
    onClick?: () => void;
    hoverable?: boolean;
}

export function Card({
    children,
    className,
    variant = 'default',
    onClick,
    hoverable = false,
}: CardProps) {
    const baseStyles = 'rounded-2xl p-5 transition-all duration-300';

    const variants = {
        default:
            'bg-slate-800/50 border border-slate-700/50',
        gradient:
            'bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/30',
        glass:
            'bg-white/5 backdrop-blur-xl border border-white/10',
    };

    const hoverStyles = hoverable
        ? 'cursor-pointer hover:scale-[1.02] hover:shadow-xl hover:border-indigo-500/30'
        : '';

    return (
        <div
            className={cn(baseStyles, variants[variant], hoverStyles, className)}
            onClick={onClick}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick ? 0 : undefined}
        >
            {children}
        </div>
    );
}
