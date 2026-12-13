import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/config/motion';

export interface ExpandableContentProps {
  open: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Smoothly reveals and collapses conditional content ("Other" inputs, disclosures)
 * while unmounting collapsed content so no hidden focusable elements remain.
 */
export function ExpandableContent({ open, children, className }: ExpandableContentProps) {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={{
            duration: prefersReduced ? MOTION_DURATIONS.instant : MOTION_DURATIONS.fast,
            ease: MOTION_EASINGS.standard,
          }}
          style={{ overflow: 'hidden' }}
          className={className}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
