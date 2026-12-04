import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Cargando información...' }) {
  return (
    <div
      className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-xl border border-[#242424] bg-[#171717] p-8 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#2a2a2a] border-t-[#E6B766]" />
      <p className="text-sm text-[#B5AFA4]">{label}</p>
    </div>
  );
}

export function ErrorState({
  title = 'No se pudo cargar esta sección',
  message = 'Ocurrió un error al consultar el servidor.',
  onRetry,
}) {
  return (
    <div
      className="flex flex-col items-start gap-4 rounded-xl border border-[#D33636]/40 bg-[#1B1414] p-6"
      role="alert"
    >
      <div className="flex items-center gap-3 text-[#D33636]">
        <AlertTriangle className="h-5 w-5 shrink-0" />
        <h2 className="text-lg font-semibold text-[#F3F0EA]">{title}</h2>
      </div>
      <p className="text-sm leading-relaxed text-[#B5AFA4]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg border border-[#E6B766]/60 bg-[#191919] px-4 py-2 text-sm font-medium text-[#E6B766] transition hover:bg-[#E6B766]/10"
        >
          <RefreshCw className="h-4 w-4" />
          Reintentar
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title = 'Sin elementos publicados',
  description = 'Aún no hay contenido disponible en esta sección.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#242424] bg-[#171717] px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#2A2A2A] bg-[#131313] text-[#E6B766]">
        <Inbox className="h-5 w-5" />
      </div>
      <h2 className="text-lg font-medium text-[#F3F0EA]">{title}</h2>
      <p className="max-w-md text-sm text-[#B5AFA4]">{description}</p>
      {action}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle }) {
  return (
    <header className="mb-10 border-b border-[#242424] pb-6">
      {eyebrow && (
        <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#B5AFA4]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#D33636]" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
      )}
      <h1 className="text-3xl font-semibold tracking-tight text-[#E6B766] sm:text-4xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#B5AFA4]">{subtitle}</p>
      )}
    </header>
  );
}
