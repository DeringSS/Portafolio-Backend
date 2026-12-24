const BADGE_VARIANTS = {
  neutral:
    'border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]',
  accent:
    'border border-[var(--accent)]/25 bg-[var(--accent-soft)] text-[var(--accent-text)]',
  gold:
    'border border-[var(--ochre-border)] bg-[var(--ochre-soft)] text-[var(--ochre-text)]',
  goldSolid:
    'border border-transparent bg-[var(--ochre)] font-semibold text-[var(--ochre-ink)]',
  success:
    'border border-[var(--success-border)] bg-[var(--success-soft)] text-[var(--success)]',
  danger:
    'border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]',
  outline:
    'border border-[var(--border-strong)] bg-transparent text-[var(--text-secondary)]',
};

export function Badge({ variant = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[2px] px-2 py-0.5 text-[11px] font-medium tracking-[0.01em] ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
