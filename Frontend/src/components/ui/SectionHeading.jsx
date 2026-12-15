export function SectionHeading({
  as: HeadingTag = 'h2',
  index,
  eyebrow,
  title,
  subtitle,
  action,
  className = '',
}) {
  return (
    <div
      className={`mb-8 flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-end ${className}`}
    >
      <div className="min-w-0">
        {(index || eyebrow) && (
          <div className="mb-2 flex items-center gap-2 font-mono text-xs tracking-[0.08em] text-[var(--text-muted)] uppercase">
            {index && <span className="text-[var(--gold-text)]">{index}</span>}
            {eyebrow && <span>{eyebrow}</span>}
          </div>
        )}
        <div className="inline-block max-w-full">
          <HeadingTag className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl">
            {title}
          </HeadingTag>
          <div
            className="mt-3 h-[2px] w-full rounded-full bg-gradient-to-r from-[var(--gold-bright)] to-[var(--accent)]"
            aria-hidden="true"
          />
        </div>
        {subtitle && (
          <p className="mt-2.5 max-w-[65ch] text-base leading-[1.65] text-[var(--text-secondary)]">
            {subtitle}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
