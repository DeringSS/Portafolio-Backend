import { AnimatePresence, m, useReducedMotion } from 'framer-motion';

export const EASE_EDITORIAL = [0.23, 1, 0.32, 1];

export const SPRING_RETRO = {
  type: 'spring',
  stiffness: 520,
  damping: 36,
  mass: 0.7,
};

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

export function RetroHeroBeat({ children, delay = 0, y = 12, className = '' }) {
  const reduced = useReducedMotion();

  return (
    <m.div
      initial={{ opacity: 0, y: reduced ? 0 : y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduced ? 0.1 : 0.34,
        delay: reduced ? 0 : delay,
        ease: EASE_EDITORIAL,
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function RetroSlideSwap({ itemKey, direction = 1, children, className = '' }) {
  const reduced = useReducedMotion();
  const offset = reduced ? 0 : 22;

  return (
    <AnimatePresence mode="wait" custom={direction} initial={false}>
      <m.div
        key={itemKey}
        custom={direction}
        variants={{
          enter: (dir) => ({ opacity: 0, x: dir * offset }),
          center: { opacity: 1, x: 0 },
          exit: (dir) => ({ opacity: 0, x: dir * -offset }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: reduced ? 0.08 : 0.18, ease: EASE_EDITORIAL }}
        className={className}
      >
        {children}
      </m.div>
    </AnimatePresence>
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
