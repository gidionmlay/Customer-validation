import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/config/motion';

export interface FeedbackRevealProps {
  visible: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Gentle, non-shaking reveal for validation alerts and inline feedback.
 */
export function FeedbackReveal({ visible, children, className }: FeedbackRevealProps) {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <AnimatePresence initial={false}>
      {visible ? (
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{
            duration: prefersReduced ? MOTION_DURATIONS.instant : MOTION_DURATIONS.fast,
            ease: MOTION_EASINGS.standard,
          }}
          className={className}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
