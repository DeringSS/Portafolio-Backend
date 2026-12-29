export const inputBaseClass =
  'w-full rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-[border-color,box-shadow] duration-150 focus-visible:border-[var(--accent)] focus-visible:shadow-[3px_3px_0_var(--accent)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60';

export const selectBaseClass =
  'w-full rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] transition-[border-color,box-shadow] duration-150 focus-visible:border-[var(--accent)] focus-visible:shadow-[3px_3px_0_var(--accent)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60';

export const textareaBaseClass =
  'w-full resize-y rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-[border-color,box-shadow] duration-150 focus-visible:border-[var(--accent)] focus-visible:shadow-[3px_3px_0_var(--accent)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60';

export function Input({ className = '', ...props }) {
  return <input className={`${inputBaseClass} ${className}`.trim()} {...props} />;
}

export function Select({ className = '', children, ...props }) {
  return (
    <select className={`${selectBaseClass} ${className}`.trim()} {...props}>
      {children}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return <textarea className={`${textareaBaseClass} ${className}`.trim()} {...props} />;
}

export function FormField({
  htmlFor,
  label,
  required = false,
  hint,
  counter,
  error,
  children,
}) {
  return (
    <div>
      {(label || counter) && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          {label && (
            <label
              htmlFor={htmlFor}
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              {label}{' '}
              {required && (
                <span className="text-[var(--ochre-text)]" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          )}
          {counter && (
            <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              {counter}
            </span>
          )}
        </div>
      )}
      {children}
      {hint && !error && (
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">{hint}</p>
      )}
      {error && (
        <p className="mt-1.5 text-xs text-[var(--danger)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
