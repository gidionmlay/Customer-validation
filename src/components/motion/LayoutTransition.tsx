import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/components/motion/tokens';

export interface LayoutTransitionProps {
  transitionKey: string | number;
  children: ReactNode;
  className?: string;
}

/**
 * Reusable layout-level transition wrapper.
 * Exits previous content subtly upward and fades in new content.
 * Respects `MotionConfig reducedMotion="user"`.
 */
export function LayoutTransition({ transitionKey, children, className }: LayoutTransitionProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={transitionKey}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{
          duration: MOTION_DURATIONS.moderate,
          ease: MOTION_EASINGS.editorial,
        }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
