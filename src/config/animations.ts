// Animation configuration for the entire application
// Centralized animation presets, easing, and duration tokens
// Premium SaaS-grade micro-interactions

export const durations = {
  fast: 0.15,
  normal: 0.3,
  slow: 0.5,
  slower: 0.8,
} as const;

export const easings = {
  easeOut: [0.16, 1, 0.3, 1],
  easeIn: [0.4, 0, 1, 1],
  easeInOut: [0.4, 0, 0.2, 1],
  spring: { type: "spring", stiffness: 300, damping: 30 },
  bounce: { type: "spring", stiffness: 500, damping: 25 },
} as const;

// Page transition variants
export const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: durations.normal, ease: easings.easeOut },
};

// Fade up animation for sections
export const fadeUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: durations.slow, ease: easings.easeOut },
};

// Fade in animation
export const fadeIn = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true },
  transition: { duration: durations.normal },
};

// Scale up animation
export const scaleUp = {
  initial: { opacity: 0, scale: 0.9 },
  whileInView: { opacity: 1, scale: 1 },
  viewport: { once: true },
  transition: { duration: durations.normal, ease: easings.easeOut },
};

// Stagger container for children animations
export const staggerContainer = {
  initial: {},
  whileInView: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
  viewport: { once: true, margin: "-50px" },
};

// Stagger item animation
export const staggerItem = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: durations.normal, ease: easings.easeOut },
};

// Card hover animation
export const cardHover = {
  rest: { scale: 1, y: 0 },
  hover: { 
    scale: 1.02, 
    y: -8,
    transition: { duration: durations.fast, ease: easings.easeOut }
  },
};

// Card with glow effect
export const cardGlow = {
  rest: { 
    boxShadow: "0 0 0 0 rgba(var(--primary-rgb), 0)",
  },
  hover: { 
    boxShadow: "0 0 30px 0 rgba(var(--primary-rgb), 0.15)",
    transition: { duration: durations.normal }
  },
};

// Icon animation
export const iconMotion = {
  rest: { rotate: 0, scale: 1 },
  hover: { 
    rotate: 5, 
    scale: 1.1,
    transition: { duration: durations.fast, ease: easings.bounce }
  },
};

// Slide in from left
export const slideInLeft = {
  initial: { opacity: 0, x: -60 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true },
  transition: { duration: durations.slow, ease: easings.easeOut },
};

// Slide in from right
export const slideInRight = {
  initial: { opacity: 0, x: 60 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true },
  transition: { duration: durations.slow, ease: easings.easeOut },
};

// Modal/dialog animation
export const modalAnimation = {
  initial: { opacity: 0, scale: 0.95, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95, y: 20 },
  transition: { duration: durations.normal, ease: easings.easeOut },
};

// Floating action button animation
export const floatingButtonAnimation = {
  initial: { scale: 0, opacity: 0 },
  animate: { 
    scale: 1, 
    opacity: 1,
    transition: { delay: 1, duration: durations.normal, ease: easings.bounce }
  },
  hover: { scale: 1.1 },
  tap: { scale: 0.95 },
};

// Pulse animation for attention
export const pulseAnimation = {
  animate: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

// Count up animation helper
export const countUpConfig = {
  duration: 2,
  separator: ",",
  useEasing: true,
  easingFn: (t: number, b: number, c: number, d: number) => {
    t /= d;
    return c * t * t + b;
  },
};

// Lightbox/gallery animation
export const lightboxAnimation = {
  overlay: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: durations.fast },
  },
  content: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.8 },
    transition: { duration: durations.normal, ease: easings.easeOut },
  },
};

// Progress bar animation
export const progressBarAnimation = {
  initial: { scaleX: 0 },
  animate: { scaleX: 1 },
  transition: { duration: durations.normal, ease: "linear" },
};

// Accordion animation
export const accordionAnimation = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: durations.normal, ease: easings.easeOut },
};

// Wizard step animation
export const wizardStepAnimation = {
  enter: {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  },
  transition: { duration: durations.normal, ease: easings.easeOut },
};

// Timeline step animation
export const timelineAnimation = {
  line: {
    initial: { scaleY: 0 },
    whileInView: { scaleY: 1 },
    viewport: { once: true },
    transition: { duration: durations.slower, ease: easings.easeOut },
  },
  dot: {
    initial: { scale: 0 },
    whileInView: { scale: 1 },
    viewport: { once: true },
    transition: { duration: durations.normal, ease: easings.bounce },
  },
};

// Carousel/slider animation
export const carouselAnimation = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
  }),
  transition: {
    x: { type: "spring", stiffness: 300, damping: 30 },
    opacity: { duration: durations.fast },
  },
};
