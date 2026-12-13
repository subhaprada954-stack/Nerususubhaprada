import type { Variants } from 'framer-motion';

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.15,
} as const;

export const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: EASE_PREMIUM,
    },
  },
};

export const staggerContainerVariant: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

export const cardHoverSpring = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 24,
};
