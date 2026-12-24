import { useCallback, useEffect, useState } from 'react';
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
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import { getAdminResumen } from '../../lib/api.js';
import { StatCard } from '../../components/ui/DataTable.jsx';
import { ErrorState, LoadingState, PageHeader } from '../../components/ui/StateViews.jsx';

export default function AdminDashboardPage() {
  const { t } = useTranslation();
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
          setError(err.message || t('admin.dashboard.loadError'));
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [token, t]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadResumen(controller.signal);
    return () => controller.abort();
  }, [loadResumen]);

  if (loading) return <LoadingState label={t('admin.dashboard.loading')} />;
  if (error) return <ErrorState message={error} onRetry={() => loadResumen()} />;

  const principales = [
    {
      label: t('admin.dashboard.publishedProjects'),
      value: resumen.proyectos_publicados,
      to: '/admin/proyectos',
      icon: FolderCheck,
      tone: 'accent',
    },
    {
      label: t('admin.dashboard.drafts'),
      value: resumen.proyectos_borrador,
      to: '/admin/proyectos',
      icon: FileEdit,
      tone: 'neutral',
    },
    {
      label: t('admin.dashboard.unreadMessages'),
      value: resumen.mensajes_no_leidos,
      to: '/admin/mensajes',
      icon: Mail,
      tone: resumen.mensajes_no_leidos > 0 ? 'danger' : 'neutral',
    },
  ];

  const secundarias = [
    {
      label: t('admin.dashboard.technologies'),
      value: resumen.total_tecnologias,
      to: '/admin/tecnologias',
      icon: Cpu,
    },
    {
      label: t('admin.dashboard.skills'),
      value: resumen.total_habilidades,
      to: '/admin/habilidades',
      icon: Wrench,
    },
    {
      label: t('admin.dashboard.experiences'),
      value: resumen.total_experiencias,
      to: '/admin/experiencia',
      icon: Briefcase,
    },
    {
      label: t('admin.dashboard.education'),
      value: resumen.total_educacion,
      to: '/admin/educacion',
      icon: Award,
    },
    {
      label: t('admin.dashboard.activeCv'),
      value: resumen.tiene_cv_activo ? t('admin.dashboard.yes') : t('admin.dashboard.no'),
      to: '/admin/cv',
      icon: FileText,
      tone: resumen.tiene_cv_activo ? 'success' : 'neutral',
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t('admin.dashboard.eyebrow')}
        title={t('admin.dashboard.title')}
        subtitle={t('admin.dashboard.subtitle')}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {principales.map((card) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            to={card.to}
            icon={card.icon}
            tone={card.tone}
          />
        ))}
      </div>

      <h2 className="font-display mt-10 mb-4 border-b border-[var(--border)] pb-3 text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
        {t('admin.dashboard.catalogsHeading')}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {secundarias.map((card) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            to={card.to}
            icon={card.icon}
            tone={card.tone || 'neutral'}
            compact
          />
        ))}
      </div>
    </div>
  );
}
