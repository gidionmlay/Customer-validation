import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/components/motion/tokens';

export interface ContentRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Subtle upward entrance for layout content blocks.
 * Respects `MotionConfig reducedMotion="user"`.
 */
export function ContentReveal({ children, className, delay = 0 }: ContentRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: MOTION_DURATIONS.standard,
        delay,
        ease: MOTION_EASINGS.editorial,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
