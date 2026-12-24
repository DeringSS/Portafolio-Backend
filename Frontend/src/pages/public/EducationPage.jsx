import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Calendar, ExternalLink, GraduationCap } from 'lucide-react';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getEducaciones } from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { useCurrentLang } from '../../lib/routes.js';
import { Badge } from '../../components/ui/Badge.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EASE_EDITORIAL } from '../../components/ui/MotionPrimitives.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateViews.jsx';

export default function EducationPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tipoActivo, setTipoActivo] = useState('todos');

  const loadEducacion = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getEducaciones(undefined, signal);
      setRegistros(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || t('states.errorMessage'));
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [t]);

  useEffect(() => {
    const controller = new AbortController();
    loadEducacion(controller.signal);
    return () => controller.abort();
  }, [loadEducacion]);

  const tiposDisponibles = useMemo(() => {
    const set = new Set(registros.map((r) => r.tipo).filter(Boolean));
    return ['certificacion', 'educacion'].filter((item) => set.has(item));
  }, [registros]);

  const filtrados = useMemo(() => {
    if (tipoActivo === 'todos') return registros;
    return registros.filter((r) => r.tipo === tipoActivo);
  }, [registros, tipoActivo]);

  return (
    <div>
      <SectionHeading
        as="h1"
        eyebrow={t('education.eyebrow')}
        title={t('education.title')}
        subtitle={t('education.subtitle')}
      />

      {loading ? (
        <LoadingState label={t('states.loading')} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadEducacion()} />
      ) : registros.length === 0 ? (
        <EmptyState title={t('education.emptyTitle')} description={t('education.emptyDesc')} />
      ) : (
        <div className="space-y-8">
          {tiposDisponibles.length > 1 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTipoActivo('todos')}
                aria-pressed={tipoActivo === 'todos'}
                className={`min-h-9 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors active:scale-[0.97] ${
                  tipoActivo === 'todos'
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                    : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t('education.all')}
              </button>
              {tiposDisponibles.map((tipo) => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => setTipoActivo(tipo)}
                  aria-pressed={tipoActivo === tipo}
                  className={`min-h-9 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors active:scale-[0.97] ${
                    tipoActivo === tipo
                      ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t(`eduTypes.${tipo}`, { defaultValue: tipo })}
                </button>
              ))}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            {filtrados.map((item, idx) => {
              const fechas = formatRangoFechas(item.fecha_inicio, item.fecha_fin, lang);
              const Icono = item.tipo === 'certificacion' ? Award : GraduationCap;

              return (
                <m.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.26,
                    delay: Math.min(idx * 0.045, 0.18),
                    ease: EASE_EDITORIAL,
                  }}
                  className="flex"
                >
                <Card
                  as="article"
                  interactive
                  padding="md"
                  className="flex w-full flex-col justify-between"
                >
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="accent">
                          <Icono className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t(`eduTypes.${item.tipo}`, { defaultValue: item.tipo })}</span>
                        </Badge>

                        {item.estado && (
                          <Badge
                            variant={
                              item.estado === 'obtenido'
                                ? 'gold'
                                : item.estado === 'en_curso'
                                ? 'accent'
                                : 'outline'
                            }
                          >
                            {t(`eduStates.${item.estado}`, { defaultValue: item.estado })}
                          </Badge>
                        )}
                      </div>

                      {item.logo_url && (
                        <img
                          src={item.logo_url}
                          alt={item.institucion}
                          width={36}
                          height={36}
                          loading="lazy"
                          decoding="async"
                          className="h-9 w-9 rounded-md border border-[var(--border)] bg-[var(--bg)] object-contain p-1"
                        />
                      )}
                    </div>

                    <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                      {item.titulo}
                    </h2>

                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      {item.institucion}
                    </p>

                    {item.nota_estado && (
                      <p className="mt-2 font-mono text-xs text-[var(--text-muted)]">
                        {item.nota_estado}
                      </p>
                    )}

                    {fechas && (
                      <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)]">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {fechas}
                      </p>
                    )}
                  </div>

                  {item.credencial_url && (
                    <div className="mt-5 border-t border-[var(--border)] pt-3">
                      <a
                        href={item.credencial_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-8 items-center gap-1.5 py-1 font-mono text-xs font-medium text-[var(--accent-text)] transition-colors hover:underline"
                      >
                        <span>{t('education.verifyCredential')}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </Card>
                </m.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
