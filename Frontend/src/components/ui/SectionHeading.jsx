export function SectionHeading({
  as: HeadingTag = 'h2',
  eyebrow,
  title,
  subtitle,
  action,
  className = '',
}) {
  const cleanEyebrow = eyebrow ? String(eyebrow).replace(/^\d+\s*\/\s*/, '').trim() : '';

  return (
    <div
      className={`mb-8 flex flex-col justify-between gap-4 border-b-2 border-[var(--border-strong)] pb-6 sm:flex-row sm:items-end ${className}`}
    >
      <div className="min-w-0">
        {cleanEyebrow && (
          <p className="mb-2 inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[var(--accent-text)]">
            <span className="inline-block h-2 w-2 rounded-[1px] bg-[var(--accent)]" aria-hidden="true" />
            <span>{cleanEyebrow}</span>
          </p>
        )}
        <HeadingTag className="ts-title text-3xl text-[var(--text-primary)] sm:text-4xl">
          {title}
        </HeadingTag>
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
