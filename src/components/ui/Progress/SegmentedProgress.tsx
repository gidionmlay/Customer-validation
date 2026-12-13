import { cn } from '@/utils/cn';

export interface ProgressSegment {
  id: string;
  label: string;
}

export interface SegmentedProgressProps {
  segments: ProgressSegment[];
  /** Zero-based index of the current active segment */
  currentIndex: number;
  ariaLabel?: string;
  className?: string;
}

export function SegmentedProgress({
  segments,
  currentIndex,
  ariaLabel = 'Section progress',
  className,
}: SegmentedProgressProps) {
  const safeTotal = Math.max(1, segments.length);
  const clampedIndex = Math.min(safeTotal - 1, Math.max(0, currentIndex));

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={1}
      aria-valuemax={safeTotal}
      aria-valuenow={clampedIndex + 1}
      aria-valuetext={segments[clampedIndex]?.label}
      className={cn('flex flex-col gap-2', className)}
    >
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${safeTotal}, minmax(0, 1fr))` }}
      >
        {segments.map((segment, index) => {
          const isCompleted = index < clampedIndex;
          const isCurrent = index === clampedIndex;

          return (
            <div key={segment.id} className="flex flex-col gap-1.5">
              <div
                className={cn(
                  'h-2 w-full rounded-[var(--progress-radius)] transition-colors duration-[var(--duration-moderate)]',
                  isCompleted
                    ? 'bg-[var(--color-action-primary)]'
                    : isCurrent
                      ? 'bg-[var(--color-surface-brand)] ring-1 ring-inset ring-[var(--color-action-primary)]'
                      : 'bg-[var(--color-border-subtle)]',
                )}
              />
              <span
                className={cn(
                  'truncate text-caption',
                  isCurrent
                    ? 'font-semibold text-[var(--color-text-primary)]'
                    : isCompleted
                      ? 'text-[var(--color-text-secondary)]'
                      : 'text-[var(--color-text-muted)]',
                )}
              >
                {segment.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
