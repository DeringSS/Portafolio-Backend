const BADGE_VARIANTS = {
  neutral:
    'border-[1.5px] border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]',
  accent:
    'border-[1.5px] border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--accent-text)]',
  gold:
    'border-[1.5px] border-[var(--ochre-border)] bg-[var(--ochre-soft)] text-[var(--ochre-text)]',
  goldSolid:
    'border-[1.5px] border-[var(--ochre)] bg-[var(--ochre)] font-semibold text-[var(--ochre-ink)]',
  success:
    'border-[1.5px] border-[var(--success-border)] bg-[var(--success-soft)] text-[var(--success)]',
  danger:
    'border-[1.5px] border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]',
  outline:
    'border-[1.5px] border-[var(--border-strong)] bg-transparent text-[var(--text-secondary)]',
};

export function Badge({ variant = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[2px] px-2 py-0.5 text-[11px] font-semibold tracking-[0.015em] ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
