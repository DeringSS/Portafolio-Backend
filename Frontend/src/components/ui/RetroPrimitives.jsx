import { m, useReducedMotion, useScroll, useSpring } from 'framer-motion';

export function RetroWindowBar({
  code,
  right = null,
  live = false,
  inverted = false,
  className = '',
}) {
  const barTheme = inverted
    ? 'border-[var(--band-border)] bg-[var(--band-bg)] text-[var(--band-muted)]'
    : 'border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]';

  const squareTheme = inverted
    ? 'border-[var(--band-border)] bg-[var(--band-muted)]/40'
    : 'border-[var(--border-strong)] bg-[var(--surface)]';

  return (
    <div
      className={`flex min-h-9 items-center justify-between gap-3 border-b-2 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.04em] ${barTheme} ${className}`.trim()}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="inline-flex shrink-0 items-center gap-1.5" aria-hidden="true">
          {live ? (
            <span className="retro-led" />
          ) : (
            <span className="inline-block h-2 w-2 rounded-[1px] bg-[var(--accent)]" />
          )}
          <span className={`inline-block h-2 w-2 rounded-[1px] border ${squareTheme}`} />
          <span className={`inline-block h-2 w-2 rounded-[1px] border ${squareTheme}`} />
        </span>
        <span className="truncate font-medium">{code}</span>
      </div>

      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>
  );
}

export function RetroScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 36,
    restDelta: 0.001,
  });

  if (reduced) return null;

  return (
    <m.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none absolute right-0 -bottom-[2px] left-0 h-[3px] origin-left bg-[var(--accent)]"
    />
  );
}

export function RetroTicker({ items = [], ariaLabel }) {
  const reduced = useReducedMotion();
  if (!items || items.length === 0) return null;

  const renderGroup = (hidden = false) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-6 pr-6 font-mono text-xs uppercase tracking-[0.05em] text-[var(--text-secondary)]"
    >
      {items.map((item, idx) => (
        <li key={`${hidden ? 'dup' : 'main'}-${item}-${idx}`} className="inline-flex items-center gap-6">
          <span className="whitespace-nowrap">{item}</span>
          <span className="text-[10px] text-[var(--accent)]" aria-hidden="true">
            ◆
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label={ariaLabel}
      className="retro-marquee overflow-hidden rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] py-2.5 shadow-[3px_3px_0_var(--retro-shadow-color)]"
    >
      {reduced ? (
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 font-mono text-xs uppercase tracking-[0.05em] text-[var(--text-secondary)]">
          {items.map((item, idx) => (
            <li key={`static-${item}-${idx}`} className="inline-flex items-center gap-2">
              <span className="text-[10px] text-[var(--accent)]" aria-hidden="true">
                ◆
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="retro-marquee-track">
          {renderGroup(false)}
          {renderGroup(true)}
        </div>
      )}
    </section>
  );
}

export function RetroCornerBrackets({ className = '' }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute inset-0 z-10 ${className}`.trim()}>
      <span className="absolute top-2.5 left-2.5 h-3 w-3 border-t-2 border-l-2 border-[var(--accent)] opacity-85 transition-opacity duration-150 group-hover:opacity-100" />
      <span className="absolute top-2.5 right-2.5 h-3 w-3 border-t-2 border-r-2 border-[var(--accent)] opacity-85 transition-opacity duration-150 group-hover:opacity-100" />
      <span className="absolute bottom-2.5 left-2.5 h-3 w-3 border-b-2 border-l-2 border-[var(--accent)] opacity-85 transition-opacity duration-150 group-hover:opacity-100" />
      <span className="absolute right-2.5 bottom-2.5 h-3 w-3 border-r-2 border-b-2 border-[var(--accent)] opacity-85 transition-opacity duration-150 group-hover:opacity-100" />
    </span>
  );
}
