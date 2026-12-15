import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Cpu,
  FileEdit,
  FileText,
  FolderCheck,
  Mail,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { getAdminResumen } from '../../lib/api.js';
import { ErrorState, LoadingState, PageHeader } from '../../components/ui/StateViews.jsx';

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadResumen = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await getAdminResumen(token, signal);
        setResumen(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'No se pudo cargar el resumen');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadResumen(controller.signal);
    return () => controller.abort();
  }, [loadResumen]);

  if (loading) return <LoadingState label="Cargando resumen..." />;
  if (error) return <ErrorState message={error} onRetry={() => loadResumen()} />;

  const principales = [
    {
      label: 'Proyectos publicados',
      value: resumen.proyectos_publicados,
      to: '/admin/proyectos',
      icon: FolderCheck,
      cardClass: 'border-[var(--gold-border)]',
      barClass: 'from-[var(--gold-bright)] via-[var(--gold)] to-[var(--accent)]',
      iconBadgeClass:
        'border-[var(--gold-border)] bg-[var(--gold-soft)] text-[var(--gold-text)]',
      valueClass: 'text-[var(--gold-text)]',
    },
    {
      label: 'Borradores',
      value: resumen.proyectos_borrador,
      to: '/admin/proyectos',
      icon: FileEdit,
      cardClass: 'border-[var(--border)]',
      barClass: 'from-[var(--accent)]/80 to-transparent',
      iconBadgeClass:
        'border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent-text)]',
      valueClass: 'text-[var(--text-primary)]',
    },
    {
      label: 'Mensajes sin leer',
      value: resumen.mensajes_no_leidos,
      to: '/admin/mensajes',
      icon: Mail,
      cardClass:
        resumen.mensajes_no_leidos > 0
          ? 'border-[var(--danger-border)]'
          : 'border-[var(--border)]',
      barClass:
        resumen.mensajes_no_leidos > 0
          ? 'from-[var(--danger)] via-[var(--gold-bright)] to-transparent'
          : 'from-[var(--accent)]/60 to-transparent',
      iconBadgeClass:
        resumen.mensajes_no_leidos > 0
          ? 'border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]'
          : 'border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent-text)]',
      valueClass:
        resumen.mensajes_no_leidos > 0
          ? 'text-[var(--danger)]'
          : 'text-[var(--text-primary)]',
    },
  ];

  const secundarias = [
    { label: 'Tecnologías', value: resumen.total_tecnologias, to: '/admin/tecnologias', icon: Cpu },
    { label: 'Habilidades', value: resumen.total_habilidades, to: '/admin/habilidades', icon: Wrench },
    { label: 'Experiencias', value: resumen.total_experiencias, to: '/admin/experiencia', icon: Briefcase },
    { label: 'Educación', value: resumen.total_educacion, to: '/admin/educacion', icon: Award },
    {
      label: 'CV activo',
      value: resumen.tiene_cv_activo ? 'Sí' : 'No',
      to: '/admin/cv',
      icon: FileText,
      highlight: resumen.tiene_cv_activo,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Panel de control"
        title="Resumen"
        subtitle="Estado general del contenido publicado y bandeja de contacto."
      />

      <div className="grid gap-5 sm:grid-cols-3">
        {principales.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className={`card-elevated card-interactive-glow group relative overflow-hidden rounded-lg border p-6 transition-all duration-200 ${card.cardClass}`}
            >
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${card.barClass}`}
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs tracking-[0.06em] text-[var(--text-muted)] uppercase">
                  {card.label}
                </span>
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${card.iconBadgeClass}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className={`mt-3 font-mono text-4xl font-semibold tabular-nums ${card.valueClass}`}>
                {card.value}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 mb-5 inline-block max-w-full">
        <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          Catálogos y recursos
        </h2>
        <div
          className="mt-2 h-[2px] w-full rounded-full bg-gradient-to-r from-[var(--gold-bright)] to-[var(--accent)]"
          aria-hidden="true"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {secundarias.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="card-elevated card-interactive-glow group rounded-lg border border-[var(--border)] p-4 transition-all duration-200"
            >
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <span className="font-mono text-xs">{card.label}</span>
                <Icon
                  className="h-4 w-4 text-[var(--accent-text)] transition-colors group-hover:text-[var(--gold-bright)]"
                  aria-hidden="true"
                />
              </div>
              <p
                className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
                  card.highlight ? 'text-[var(--gold-text)]' : 'text-[var(--text-primary)]'
                }`}
              >
                {card.value}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
