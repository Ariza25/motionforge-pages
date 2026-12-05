import type { MotionPreset } from '@/types/siteConfig';

export interface MotionProfile {
  ease: [number, number, number, number];
  duration: number;
  stagger: number;
  distance: number;
  spring: {
    type: 'spring';
    stiffness: number;
    damping: number;
    mass: number;
  };
}

export const MOTION_PROFILES: Record<MotionPreset, MotionProfile> = {
  kinetic: {
    ease: [0.22, 1, 0.36, 1],
    duration: 0.65,
    stagger: 0.08,
    distance: 28,
    spring: {
      type: 'spring',
      stiffness: 260,
      damping: 24,
      mass: 0.9,
    },
  },
  editorial: {
    ease: [0.16, 1, 0.3, 1],
    duration: 0.85,
    stagger: 0.11,
    distance: 22,
    spring: {
      type: 'spring',
      stiffness: 170,
      damping: 26,
      mass: 1.1,
    },
  },
  snappy: {
    ease: [0.2, 0.9, 0.25, 1],
    duration: 0.45,
    stagger: 0.055,
    distance: 18,
    spring: {
      type: 'spring',
      stiffness: 340,
      damping: 26,
      mass: 0.8,
    },
  },
};

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.18 as const,
};
