import type { Transition, Variants } from 'motion/react';

/**
 * Single authoritative motion configuration for My Steward.
 * Durations are in seconds for Motion for React.
 */
export const MOTION_DURATIONS = {
  instant: 0,
  micro: 0.12,
  fast: 0.18,
  standard: 0.25,
  moderate: 0.35,
  editorial: 0.45,
} as const;

export const MOTION_EASINGS = {
  standard: [0.4, 0, 0.2, 1] as const,
  entrance: [0.22, 1, 0.36, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  editorial: [0.16, 1, 0.3, 1] as const,
} as const;

export type NavigationDirection = 'forward' | 'backward';

export function getQuestionTransitionVariants(
  direction: NavigationDirection,
  reducedMotion: boolean,
): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: {
        opacity: 1,
        transition: { duration: MOTION_DURATIONS.micro },
      },
      exit: {
        opacity: 0,
        transition: { duration: MOTION_DURATIONS.instant },
      },
    };
  }

  const enterY = direction === 'forward' ? 10 : -8;
  const exitY = direction === 'forward' ? -6 : 6;

  return {
    initial: { opacity: 0, y: enterY },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: MOTION_DURATIONS.fast,
        ease: MOTION_EASINGS.entrance,
      },
    },
    exit: {
      opacity: 0,
      y: exitY,
      transition: {
        duration: MOTION_DURATIONS.micro,
        ease: MOTION_EASINGS.exit,
      },
    },
  };
}

export const SECTION_REVEAL_TRANSITION: Transition = {
  duration: MOTION_DURATIONS.standard,
  ease: MOTION_EASINGS.editorial,
};

export const PROGRESS_TRANSITION: Transition = {
  duration: MOTION_DURATIONS.standard,
  ease: MOTION_EASINGS.standard,
};

export const PRESS_TRANSITION: Transition = {
  duration: MOTION_DURATIONS.micro,
  ease: MOTION_EASINGS.standard,
};

export const CHECKBOX_TICK_ENTER_TRANSITION: Transition = {
  duration: MOTION_DURATIONS.fast,
  ease: MOTION_EASINGS.entrance,
};

export const CHECKBOX_TICK_EXIT_TRANSITION: Transition = {
  duration: MOTION_DURATIONS.micro,
  ease: MOTION_EASINGS.exit,
};

export const CHECKBOX_CONTAINER_TRANSITION: Transition = {
  duration: MOTION_DURATIONS.fast,
  ease: MOTION_EASINGS.standard,
};
