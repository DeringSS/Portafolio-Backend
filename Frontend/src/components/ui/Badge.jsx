const BADGE_VARIANTS = {
  neutral:
    'border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]',
  accent:
    'border border-[var(--accent)]/30 bg-[var(--accent-soft)] text-[var(--accent-text)]',
  outline:
    'border border-[var(--border-strong)] bg-transparent text-[var(--text-secondary)]',
};

export function Badge({ variant = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 font-mono text-xs tracking-[0.04em] ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
