import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button.jsx';

export function LoadingState({ label }) {
  const { t } = useTranslation();
  const displayLabel = label ?? t('states.loading');

  return (
    <div
      className="card-elevated flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-lg border border-[var(--border)] p-8 text-center"
      role="status"
      aria-live="polite"
    >
      <div
        className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border-strong)] border-t-[var(--gold-bright)]"
        aria-hidden="true"
      />
      <p className="font-mono text-xs text-[var(--text-muted)]">{displayLabel}</p>
    </div>
  );
}

export function ErrorState({ title, message, onRetry }) {
  const { t } = useTranslation();
  const displayTitle = title ?? t('states.errorTitle');
  const displayMessage = message ?? t('states.errorMessage');

  return (
    <div
      className="flex flex-col items-start gap-4 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-soft)] p-6"
      role="alert"
    >
      <div className="flex items-center gap-2.5 text-[var(--danger)]">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <h2 className="text-base font-semibold text-[var(--text-primary)]">{displayTitle}</h2>
      </div>
      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{displayMessage}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('states.retry')}</span>
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  const { t } = useTranslation();
  const displayTitle = title ?? t('states.emptyTitle');
  const displayDesc = description ?? t('states.emptyDesc');

  return (
    <div className="card-elevated flex flex-col items-center justify-center gap-3 rounded-lg border border-[var(--border)] px-6 py-12 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[var(--gold-border)] bg-[var(--gold-soft)] text-[var(--gold-text)]">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-[var(--text-primary)]">{displayTitle}</h2>
      <p className="max-w-md text-sm text-[var(--text-secondary)]">{displayDesc}</p>
      {action}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle }) {
  return (
    <header className="mb-10 border-b border-[var(--border)] pb-6">
      {eyebrow && (
        <div className="mb-2 flex items-center gap-2 font-mono text-xs tracking-[0.08em] text-[var(--gold-text)] uppercase">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--gold-bright)] shadow-[0_0_8px_var(--gold-bright)]"
            aria-hidden="true"
          />
          <span>{eyebrow}</span>
        </div>
      )}
      <div className="inline-block max-w-full">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
          {title}
        </h1>
        <div
          className="mt-3 h-[2px] w-full rounded-full bg-gradient-to-r from-[var(--gold-bright)] to-[var(--accent)]"
          aria-hidden="true"
        />
      </div>
      {subtitle && (
        <p className="mt-3 max-w-[65ch] text-base leading-[1.65] text-[var(--text-secondary)]">
          {subtitle}
        </p>
      )}
    </header>
  );
}
