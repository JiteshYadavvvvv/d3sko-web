import type { Transition } from 'framer-motion';

export const EDITORIAL_EASE_BEZIER: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const WEIGHTED_SPRING: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 36,
  mass: 0.9,
};

export const TACTILE_SPRING: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.75,
};

export const DRAWER_SPRING: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 34,
  mass: 1,
};

export const MODULE_SWITCH_TRANSITION: Transition = {
  duration: 0.38,
  ease: EDITORIAL_EASE_BEZIER,
};
