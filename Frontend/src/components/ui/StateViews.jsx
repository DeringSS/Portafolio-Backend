import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button.jsx';

export function LoadingState({ label }) {
  const { t } = useTranslation();
  const displayLabel = label ?? t('states.loading');

  return (
    <div
      className="retro-card flex min-h-[220px] flex-col items-center justify-center gap-4 rounded-[2px] p-8 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-1.5" aria-hidden="true">
        <span className="h-2.5 w-2.5 animate-pulse rounded-[1px] bg-[var(--accent)]" />
        <span
          className="h-2.5 w-2.5 animate-pulse rounded-[1px] bg-[var(--accent)]"
          style={{ animationDelay: '160ms' }}
        />
        <span
          className="h-2.5 w-2.5 animate-pulse rounded-[1px] bg-[var(--accent)]"
          style={{ animationDelay: '320ms' }}
        />
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.04em] text-[var(--text-muted)]">
        {displayLabel}
        <span className="retro-cursor-blink ml-1 text-[var(--accent-text)]" aria-hidden="true">
          _
        </span>
      </p>
    </div>
  );
}

export function ErrorState({ title, message, onRetry }) {
  const { t } = useTranslation();
  const displayTitle = title ?? t('states.errorTitle');
  const displayMessage = message ?? t('states.errorMessage');

  return (
    <div
      className="flex flex-col items-start gap-4 rounded-[2px] border-2 border-[var(--danger-border)] bg-[var(--danger-soft)] p-6 shadow-[3px_3px_0_var(--retro-shadow-color)]"
      role="alert"
    >
      <div className="flex items-center gap-2.5 text-[var(--danger)]">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <h2 className="ts-heading-admin text-base text-[var(--text-primary)]">{displayTitle}</h2>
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
    <div className="retro-card flex flex-col items-center justify-center gap-3 rounded-[2px] px-6 py-12 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] shadow-[2px_2px_0_var(--retro-shadow-color)]">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="ts-heading-admin text-base text-[var(--text-primary)]">{displayTitle}</h2>
      <p className="max-w-md text-sm text-[var(--text-secondary)]">{displayDesc}</p>
      {action}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle }) {
  const cleanEyebrow = eyebrow ? String(eyebrow).replace(/^\d+\s*\/\s*/, '').trim() : '';

  return (
    <header className="mb-10 border-b-2 border-[var(--border-strong)] pb-6">
      {cleanEyebrow && (
        <p className="mb-2 inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[var(--accent-text)]">
          <span className="inline-block h-2 w-2 rounded-[1px] bg-[var(--accent)]" aria-hidden="true" />
          <span>{cleanEyebrow}</span>
        </p>
      )}
      <h1 className="ts-heading-admin text-3xl text-[var(--text-primary)] sm:text-4xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-3 max-w-[65ch] text-base leading-[1.65] text-[var(--text-secondary)]">
          {subtitle}
        </p>
      )}
    </header>
  );
}
