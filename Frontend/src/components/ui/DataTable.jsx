import { Link } from 'react-router-dom';

export function DataTable({ caption, headers = [], children, className = '' }) {
  return (
    <div
      className={`overflow-x-auto rounded-[4px] border border-[var(--border)] bg-[var(--surface)] ${className}`.trim()}
    >
      <table className="w-full min-w-[600px] border-collapse text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        {headers.length > 0 && (
          <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)]">
            <tr>
              {headers.map((header, idx) => (
                <th
                  key={header.key || idx}
                  scope="col"
                  className={`px-4 py-3 text-[11px] font-semibold tracking-[0.06em] text-[var(--text-muted)] uppercase ${header.className || ''}`.trim()}
                >
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-[var(--border)]">{children}</tbody>
      </table>
    </div>
  );
}

export function DataList({ children, className = '' }) {
  return (
    <div
      className={`divide-y divide-[var(--border)] overflow-hidden rounded-[4px] border border-[var(--border)] bg-[var(--surface)] ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export function DataRow({ children, className = '' }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[var(--surface-elevated)] ${className}`.trim()}
    >
      {children}
    </div>
  );
}

const STAT_TONES = {
  neutral: 'text-[var(--text-primary)]',
  accent: 'text-[var(--accent-text)]',
  ochre: 'text-[var(--ochre-text)]',
  danger: 'text-[var(--danger)]',
  success: 'text-[var(--success)]',
};

export function StatCard({
  label,
  value,
  to,
  icon: Icon,
  tone = 'neutral',
  compact = false,
}) {
  const classes = `group block rounded-[4px] border border-[var(--border)] bg-[var(--surface)] transition-[border-color,background-color] duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] ${
    compact ? 'p-4' : 'p-5 sm:p-6'
  }`;

  const inner = (
    <>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold tracking-[0.06em] text-[var(--text-muted)] uppercase">
          {label}
        </span>
        {Icon && (
          <Icon
            className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-colors group-hover:text-[var(--text-primary)]"
            aria-hidden="true"
          />
        )}
      </div>
      <p
        className={`font-display font-semibold tabular-nums ${
          compact ? 'mt-2 text-2xl' : 'mt-3 text-4xl'
        } ${STAT_TONES[tone] || STAT_TONES.neutral}`}
      >
        {value}
      </p>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes}>
        {inner}
      </Link>
    );
  }

  return <div className={classes}>{inner}</div>;
}
