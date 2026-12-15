import { motion } from 'framer-motion';
import { DURATION, EASE_EDITORIAL } from './MotionPrimitives.jsx';

const PADDING = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  as = 'div',
  interactive = false,
  padding = 'md',
  className = '',
  children,
  ...props
}) {
  const baseClass = `card-elevated rounded-lg border border-[var(--border)] transition-[border-color,box-shadow,background-color] duration-200 ${
    interactive ? 'card-interactive-glow' : ''
  } ${PADDING[padding] ?? PADDING.md} ${className}`;

  if (interactive) {
    const MotionTag = as === 'article' ? motion.article : motion.div;
    return (
      <MotionTag
        whileHover={{ y: -2 }}
        transition={{ duration: DURATION.fast, ease: EASE_EDITORIAL }}
        className={baseClass}
        {...props}
      >
        {children}
      </MotionTag>
    );
  }

  const Tag = as;
  return (
    <Tag className={baseClass} {...props}>
      {children}
    </Tag>
  );
}
