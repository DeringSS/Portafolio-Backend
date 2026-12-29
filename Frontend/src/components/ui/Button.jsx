import { Link } from 'react-router-dom';

const VARIANTS = {
  primary:
    'retro-btn bg-[var(--cta-bg)] text-[var(--cta-text)] hover:bg-[var(--cta-hover)]',
  specimen: 'ts-button',
  specimenInverted: 'ts-button ts-button--inverted',
  secondary:
    'retro-btn bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] active:scale-[0.97]',
  danger:
    'retro-btn bg-[var(--danger)] text-white hover:opacity-92',
  dangerOutline:
    'retro-btn bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger-border)] hover:bg-[var(--danger)] hover:text-white',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
  icon: 'h-9 w-9 p-0 shrink-0',
};

const SPECIMEN_SIZES = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-[15px]',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center rounded-[2px] font-medium transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-150 ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50';

export function getButtonClasses(variant = 'primary', size = 'md', className = '') {
  if (variant === 'specimen' || variant === 'specimenInverted') {
    return `${VARIANTS[variant]} ${SPECIMEN_SIZES[size] || SPECIMEN_SIZES.md} ${className}`.trim();
  }
  return `${BASE_CLASSES} ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`.trim();
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={getButtonClasses(variant, size, className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  to,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  external = false,
  children,
  ...props
}) {
  const classes = getButtonClasses(variant, size, className);

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={classes}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
    >
      {children}
    </a>
  );
}
