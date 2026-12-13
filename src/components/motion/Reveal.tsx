import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/components/motion/tokens';

export interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Simple, purposeful content reveal.
 * Automatically respects `prefers-reduced-motion` via root MotionConfig.
 */
export function Reveal({ children, className, delay = 0, yOffset = 10 }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: MOTION_DURATIONS.moderate,
        delay,
        ease: MOTION_EASINGS.editorial,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
