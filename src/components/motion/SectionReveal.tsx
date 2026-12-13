import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATIONS, SECTION_REVEAL_TRANSITION } from '@/config/motion';

export interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function SectionReveal({ children, className, delay = 0 }: SectionRevealProps) {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReduced
          ? { duration: MOTION_DURATIONS.micro, delay }
          : { ...SECTION_REVEAL_TRANSITION, delay }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}
