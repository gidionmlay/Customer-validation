import type { KeyboardEvent } from 'react';
import { cn } from '@/utils/cn';

export interface RatingQuestionProps {
  min?: number;
  max?: number;
  minLabel: string;
  maxLabel: string;
  value: number | null;
  onChange: (value: number) => void;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
}

export function RatingQuestion({
  min = 1,
  max = 5,
  minLabel,
  maxLabel,
  value,
  onChange,
  ariaLabel,
  disabled = false,
  className,
}: RatingQuestionProps) {
  const steps = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || steps.length === 0) return;

    const currentIndex = value !== null ? steps.indexOf(value) : -1;
    let nextIndex = -1;

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      nextIndex = currentIndex < 0 ? 0 : Math.min(steps.length - 1, currentIndex + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      nextIndex = currentIndex <= 0 ? 0 : currentIndex - 1;
    }

    if (nextIndex >= 0) {
      const nextStep = steps[nextIndex];
      if (nextStep !== undefined) {
        onChange(nextStep);
      }
    }
  };

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        role="radiogroup"
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        className="grid gap-2.5"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((step) => {
          const isSelected = value === step;
          return (
            <button
              key={step}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${step} of ${max}`}
              disabled={disabled}
              onClick={() => onChange(step)}
              className={cn(
                'flex min-h-[52px] items-center justify-center rounded-[var(--card-radius)] border text-body-large font-semibold transition-colors duration-[var(--duration-fast)]',
                'cursor-pointer disabled:cursor-not-allowed',
                isSelected
                  ? 'border-[var(--color-selected-border)] bg-[var(--color-action-primary)] text-[var(--color-text-inverse)]'
                  : 'border-[var(--color-border-default)] bg-[var(--color-surface-primary)] text-[var(--color-text-primary)] hover:border-[var(--color-border-interactive)] hover:bg-[var(--color-selected-surface)]/50',
                disabled &&
                  'bg-[var(--color-disabled-surface)] text-[var(--color-disabled-text)] border-[var(--color-border-subtle)]',
              )}
            >
              {step}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4 text-body-small text-[var(--color-text-secondary)]">
        <span>{minLabel}</span>
        <span className="text-right">{maxLabel}</span>
      </div>
    </div>
  );
}
