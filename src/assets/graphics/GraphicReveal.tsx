import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/config/motion';

interface GraphicRevealProps {
  children: ReactNode;
}

/**
 * Subtle one-time editorial reveal for decorative SVG compositions.
 * Halts after reveal and respects prefers-reduced-motion.
 */
export function GraphicReveal({ children }: GraphicRevealProps) {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={
        prefersReduced
          ? { duration: MOTION_DURATIONS.instant }
          : { duration: MOTION_DURATIONS.editorial, ease: MOTION_EASINGS.editorial }
      }
      className="relative inline-flex w-full items-center justify-center"
    >
      {children}
    </motion.div>
  );
}
