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
      className={`mb-8 flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end ${className}`}
    >
      <div className="min-w-0">
        {cleanEyebrow && (
          <p className="mb-2 text-xs font-medium text-[var(--accent-text)]">
            {cleanEyebrow}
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
