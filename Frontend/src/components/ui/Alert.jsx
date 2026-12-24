import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';

const ALERT_STYLES = {
  error: {
    container: 'border-[var(--danger-border)] bg-[var(--danger-soft)]',
    iconClass: 'text-[var(--danger)]',
    Icon: ShieldAlert,
    role: 'alert',
  },
  success: {
    container: 'border-[var(--success-border)] bg-[var(--success-soft)]',
    iconClass: 'text-[var(--success)]',
    Icon: CheckCircle2,
    role: 'status',
  },
  warning: {
    container: 'border-[var(--ochre-border)] bg-[var(--ochre-soft)]',
    iconClass: 'text-[var(--ochre-text)]',
    Icon: AlertTriangle,
    role: 'alert',
  },
  info: {
    container: 'border-[var(--accent)]/30 bg-[var(--accent-soft)]',
    iconClass: 'text-[var(--accent-text)]',
    Icon: Info,
    role: 'status',
  },
};

export function Alert({
  id,
  variant = 'info',
  message,
  children,
  onClose,
  closeLabel = 'Cerrar',
  className = '',
}) {
  const content = message ?? children;
  if (!content) return null;

  const style = ALERT_STYLES[variant] || ALERT_STYLES.info;
  const Icon = style.Icon;

  return (
    <div
      id={id}
      role={style.role}
      className={`flex items-start justify-between gap-3 rounded-[2px] border px-4 py-3 text-sm text-[var(--text-primary)] ${style.container} ${className}`.trim()}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconClass}`} aria-hidden="true" />
        <div className="min-w-0 leading-relaxed">{content}</div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] text-[var(--text-muted)] transition-colors hover:bg-black/5 hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
