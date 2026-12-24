export function SectionHeading({
  as: HeadingTag = 'h2',
  eyebrow,
  title,
  subtitle,
  action,
  className = '',
}) {
  return (
    <div
      className={`mb-8 flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2 text-xs font-medium tracking-[0.06em] text-[var(--text-muted)] uppercase">
            {eyebrow}
          </p>
        )}
        <HeadingTag className="font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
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
