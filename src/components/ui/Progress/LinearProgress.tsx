import { motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATIONS, PROGRESS_TRANSITION } from '@/config/motion';
import { cn } from '@/utils/cn';

export interface LinearProgressProps {
  /** Progress value between 0 and 100 */
  value: number;
  label?: string;
  showPercentage?: boolean;
  className?: string;
}

export function LinearProgress({
  value,
  label = 'Progress',
  showPercentage = false,
  className,
}: LinearProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label || showPercentage ? (
        <div className="flex items-center justify-between gap-4 text-caption text-[var(--color-text-secondary)]">
          <span>{label}</span>
          {showPercentage ? <span className="tabular-nums">{Math.round(clamped)}%</span> : null}
        </div>
      ) : null}

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        className="h-2 w-full overflow-hidden rounded-[var(--progress-radius)] bg-[var(--color-border-subtle)]"
      >
        <motion.div
          initial={false}
          animate={{ width: `${clamped}%` }}
          transition={prefersReduced ? { duration: MOTION_DURATIONS.instant } : PROGRESS_TRANSITION}
          className="h-full rounded-[var(--progress-radius)] bg-[var(--color-action-primary)]"
        />
      </div>
    </div>
  );
}
