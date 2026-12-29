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
        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)] shadow-[2px_2px_0_var(--retro-shadow-accent)]'
        : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] hover:shadow-[2px_2px_0_var(--retro-shadow-color)]'
      : active
      ? 'border-[var(--retro-border-ink)] bg-[var(--cta-bg)] text-[var(--cta-text)] shadow-[2px_2px_0_var(--retro-shadow-accent)]'
      : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] hover:shadow-[2px_2px_0_var(--retro-shadow-color)]';

  return (
    <button
      type="button"
      aria-pressed={active}
      className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[2px] border-2 px-3 py-1.5 font-mono text-xs font-medium transition-[transform,box-shadow,background-color,border-color,color] duration-150 ease-[var(--ease-out)] active:translate-x-[1.5px] active:translate-y-[1.5px] active:shadow-none motion-reduce:transition-none motion-reduce:active:translate-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${toneClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
