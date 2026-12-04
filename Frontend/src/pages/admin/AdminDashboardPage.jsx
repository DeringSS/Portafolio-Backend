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
      accent: 'border-[#E6B766]/50 text-[#E6B766]',
    },
    {
      label: 'Borradores',
      value: resumen.proyectos_borrador,
      to: '/admin/proyectos',
      icon: FileEdit,
      accent: 'border-[#2E2E2E] text-[#F3F0EA]',
    },
    {
      label: 'Mensajes sin leer',
      value: resumen.mensajes_no_leidos,
      to: '/admin/mensajes',
      icon: Mail,
      accent:
        resumen.mensajes_no_leidos > 0
          ? 'border-[#D33636]/70 text-[#D33636]'
          : 'border-[#2E2E2E] text-[#F3F0EA]',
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
              className={`rounded-xl border bg-[#171717] p-6 transition hover:bg-[#1C1C1C] ${card.accent}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-wider text-[#B5AFA4] uppercase">
                  {card.label}
                </span>
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold">
                {card.value}
              </p>
            </Link>
          );
        })}
      </div>

      <h2 className="mt-10 mb-4 font-[family-name:var(--font-display)] text-xl font-semibold text-[#E6B766]">
        Catálogos y recursos
      </h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {secundarias.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="rounded-xl border border-[#242424] bg-[#171717] p-4 transition hover:border-[#E6B766]/50"
            >
              <div className="flex items-center justify-between text-[#B5AFA4]">
                <span className="text-xs">{card.label}</span>
                <Icon className="h-4 w-4 text-[#E6B766]" />
              </div>
              <p className="mt-2 text-2xl font-semibold text-[#F3F0EA]">{card.value}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
