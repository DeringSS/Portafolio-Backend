import { m, useReducedMotion } from 'framer-motion';

export const EASE_EDITORIAL = [0.23, 1, 0.32, 1];

export const DURATION = {
  fast: 0.15,
  base: 0.24,
  reveal: 0.32,
};

export function RouteTransition({ children, className = '' }) {
  const reduced = useReducedMotion();

  return (
    <m.div
      initial={{ opacity: 0, y: reduced ? 0 : 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0.08 : 0.16, ease: EASE_EDITORIAL }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function Reveal({ children, className = '', delay = 0, y = 10 }) {
  const reduced = useReducedMotion();

  return (
    <m.div
      initial={{ opacity: 0, y: reduced ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: reduced ? 0.1 : DURATION.reveal,
        ease: EASE_EDITORIAL,
        delay: reduced ? 0 : delay,
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerContainer({ children, className = '', staggerDelay = 0.045, delay = 0 }) {
  const reduced = useReducedMotion();

  return (
    <m.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reduced ? 0 : staggerDelay,
            delayChildren: reduced ? 0 : delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerItem({ children, className = '', y = 10 }) {
  const reduced = useReducedMotion();

  return (
    <m.div
      variants={{
        hidden: { opacity: 0, y: reduced ? 0 : y },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: reduced ? 0.1 : DURATION.base,
            ease: EASE_EDITORIAL,
          },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}
