import { useId, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AnimatedCheckbox } from '@/components/ui/Checkbox/AnimatedCheckbox';
import { PRESS_TRANSITION } from '@/config/motion';
import { cn } from '@/utils/cn';

export interface SelectionCardProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  selected: boolean;
  disabled?: boolean;
  mode?: 'single' | 'multiple';
  layout?: 'vertical' | 'horizontal';
  onSelect: () => void;
  className?: string;
}

/**
 * Reusable selection card for survey answer options.
 * - `mode="multiple"` uses a native <input type="checkbox"> wrapped in a full-card <label>
 *   paired with AnimatedCheckbox for accessible keyboard toggling and zero double-toggle risk.
 * - `mode="single"` uses radio button semantics for single-choice questions.
 */
export function SelectionCard({
  title,
  description,
  icon,
  selected,
  disabled = false,
  mode = 'single',
  layout = 'horizontal',
  onSelect,
  className,
}: SelectionCardProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const inputId = useId();

  const cardSurfaceClasses = cn(
    'group relative flex w-full min-h-[56px] text-left rounded-[var(--card-radius)] border p-4 transition-colors duration-[var(--duration-fast)]',
    layout === 'vertical' ? 'flex-col items-start gap-3' : 'flex-row items-start gap-3.5',
    selected
      ? 'border-[var(--color-selected-border)] bg-[var(--color-selected-surface)] shadow-[inset_0_0_0_1px_var(--color-selected-border)]'
      : 'border-[var(--color-border-default)] bg-[var(--color-surface-primary)] hover:border-[var(--color-border-interactive)]',
    disabled &&
      'border-[var(--color-border-subtle)] bg-[var(--color-disabled-surface)] text-[var(--color-disabled-text)] opacity-75',
  );

  const labelContent = (
    <div className="flex min-w-0 flex-1 items-start gap-3">
      {icon ? (
        <span
          aria-hidden="true"
          className={cn(
            'mt-0.5 shrink-0',
            selected ? 'text-[var(--color-action-primary)]' : 'text-[var(--color-text-secondary)]',
          )}
        >
          {icon}
        </span>
      ) : null}

      <div className="min-w-0 flex-1">
        <span className="block text-body font-medium text-[var(--color-text-primary)] break-words">
          {title}
        </span>
        {description ? (
          <span className="mt-1 block text-body-small text-[var(--color-text-secondary)] break-words">
            {description}
          </span>
        ) : null}
      </div>
    </div>
  );

  if (mode === 'multiple') {
    return (
      <label
        htmlFor={inputId}
        className={cn(
          'relative block w-full select-none',
          disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          className,
        )}
      >
        <input
          id={inputId}
          type="checkbox"
          checked={selected}
          aria-checked={selected}
          disabled={disabled}
          onChange={() => {
            if (!disabled) onSelect();
          }}
          className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
        <motion.div
          whileTap={disabled || prefersReduced ? undefined : { scale: 0.99 }}
          transition={PRESS_TRANSITION}
          className={cn(
            cardSurfaceClasses,
            'peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-focus-ring)] peer-focus-visible:ring-offset-2',
          )}
        >
          <AnimatedCheckbox checked={selected} disabled={disabled} className="mt-0.5" />
          {labelContent}
        </motion.div>
      </label>
    );
  }

  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      whileTap={disabled || prefersReduced ? undefined : { scale: 0.99 }}
      transition={PRESS_TRANSITION}
      onClick={disabled ? undefined : onSelect}
      className={cn(cardSurfaceClasses, 'cursor-pointer disabled:cursor-not-allowed', className)}
    >
      {/* Visible radio indicator so selection never relies on colour alone */}
      <span
        aria-hidden="true"
        className={cn(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-[var(--duration-fast)]',
          selected
            ? 'border-[var(--color-action-primary)] bg-[var(--color-action-primary)] text-[var(--color-text-inverse)]'
            : 'border-[var(--color-border-default)] bg-[var(--color-surface-primary)] group-hover:border-[var(--color-border-interactive)]',
        )}
      >
        {selected ? <span className="h-2 w-2 rounded-full bg-[var(--color-text-inverse)]" /> : null}
      </span>

      {labelContent}
    </motion.button>
  );
}
