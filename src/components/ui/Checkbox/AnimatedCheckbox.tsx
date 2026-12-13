import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CHECKBOX_CONTAINER_TRANSITION,
  CHECKBOX_TICK_ENTER_TRANSITION,
  CHECKBOX_TICK_EXIT_TRANSITION,
  MOTION_DURATIONS,
} from '@/config/motion';
import { cn } from '@/utils/cn';

export interface AnimatedCheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable visual checkbox primitive with an animated SVG tick.
 * Designed to pair with a native <input type="checkbox"> for full keyboard
 * and screen-reader accessibility without double-toggle risk.
 */
export function AnimatedCheckbox({
  checked,
  indeterminate = false,
  disabled = false,
  className,
}: AnimatedCheckboxProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const isActive = checked || indeterminate;
  const state = indeterminate ? 'indeterminate' : checked ? 'checked' : 'unchecked';

  const tickEnterTransition = prefersReduced
    ? { duration: MOTION_DURATIONS.instant }
    : CHECKBOX_TICK_ENTER_TRANSITION;
  const tickExitTransition = prefersReduced
    ? { duration: MOTION_DURATIONS.instant }
    : CHECKBOX_TICK_EXIT_TRANSITION;

  return (
    <motion.span
      aria-hidden="true"
      data-state={state}
      data-testid="animated-checkbox-box"
      initial={false}
      animate={prefersReduced ? { scale: 1 } : isActive ? { scale: [1, 0.96, 1] } : { scale: 1 }}
      transition={
        prefersReduced ? { duration: MOTION_DURATIONS.instant } : CHECKBOX_CONTAINER_TRANSITION
      }
      className={cn(
        'flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition-colors duration-[var(--duration-fast)]',
        isActive
          ? 'border-[var(--color-action-primary)] bg-[var(--color-action-primary)] text-[var(--color-text-inverse)]'
          : 'border-[var(--color-border-interactive)]/70 bg-transparent text-transparent group-hover:border-[var(--color-action-primary)] group-hover:bg-[var(--color-selected-surface)]/40',
        disabled && 'border-[var(--color-border-subtle)] opacity-60',
        className,
      )}
    >
      <AnimatePresence initial={false} mode="wait">
        {indeterminate ? (
          <motion.svg
            key="indeterminate"
            viewBox="0 0 20 20"
            className="h-3.5 w-3.5"
            data-testid="animated-checkbox-indeterminate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: tickEnterTransition }}
            exit={{ opacity: 0, transition: tickExitTransition }}
          >
            <motion.path
              d="M5 10H15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1, transition: tickEnterTransition }}
              exit={
                prefersReduced
                  ? { opacity: 0, transition: tickExitTransition }
                  : { pathLength: 0, opacity: 0, transition: tickExitTransition }
              }
            />
          </motion.svg>
        ) : checked ? (
          <motion.svg
            key="checked"
            viewBox="0 0 20 20"
            className="h-3.5 w-3.5"
            data-testid="animated-checkbox-tick"
            initial={{ opacity: prefersReduced ? 1 : 0 }}
            animate={{ opacity: 1, transition: tickEnterTransition }}
            exit={{ opacity: 0, transition: tickExitTransition }}
          >
            <motion.path
              d="M5 10.5L8.5 14L15 6.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={
                prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }
              }
              animate={{ pathLength: 1, opacity: 1, transition: tickEnterTransition }}
              exit={
                prefersReduced
                  ? { opacity: 0, transition: tickExitTransition }
                  : { pathLength: 0, opacity: 0, transition: tickExitTransition }
              }
            />
          </motion.svg>
        ) : null}
      </AnimatePresence>
    </motion.span>
  );
}
