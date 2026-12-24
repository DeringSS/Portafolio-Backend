export function FilterButton({
  active = false,
  variant = 'primary',
  className = '',
  children,
  ...props
}) {
  const toneClass =
    variant === 'subtle'
      ? active
        ? 'border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent-text)]'
        : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]'
      : active
      ? 'border border-transparent bg-[var(--cta-bg)] text-[var(--cta-text)]'
      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]';

  return (
    <button
      type="button"
      aria-pressed={active}
      className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-medium transition-[transform,background-color,border-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${toneClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
