import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { getQuestionTransitionVariants, type NavigationDirection } from '@/config/motion';

export interface QuestionTransitionProps {
  /** Stable question or step identifier (never key by language or answer value) */
  transitionKey: string | number;
  direction?: NavigationDirection;
  children: ReactNode;
  className?: string;
}

/**
 * Directional, non-blocking transition for survey questions and onboarding steps.
 * Automatically simplifies to opacity-only in reduced-motion mode.
 */
export function QuestionTransition({
  transitionKey,
  direction = 'forward',
  children,
  className,
}: QuestionTransitionProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const variants = getQuestionTransitionVariants(direction, prefersReduced);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={transitionKey}
        custom={direction}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
