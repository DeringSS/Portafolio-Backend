import { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, Calendar } from 'lucide-react';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getExperiencias } from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { useCurrentLang } from '../../lib/routes.js';
import { Badge } from '../../components/ui/Badge.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { FilterButton } from '../../components/ui/FilterButton.jsx';
import { EASE_EDITORIAL } from '../../components/ui/MotionPrimitives.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateViews.jsx';

export default function ExperiencePage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const [experiencias, setExperiencias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tipoActivo, setTipoActivo] = useState('todas');

  const loadExperiencias = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getExperiencias(undefined, signal);
      setExperiencias(Array.isArray(data) ? data : []);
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
    loadExperiencias(controller.signal);
    return () => controller.abort();
  }, [loadExperiencias]);

  const tiposDisponibles = useMemo(() => {
    const set = new Set(experiencias.map((e) => e.tipo).filter(Boolean));
    return ['laboral', 'freelance', 'universidad'].filter((item) => set.has(item));
  }, [experiencias]);

  const filtradas = useMemo(() => {
    if (tipoActivo === 'todas') return experiencias;
    return experiencias.filter((e) => e.tipo === tipoActivo);
  }, [experiencias, tipoActivo]);

  return (
    <div>
      <SectionHeading
        as="h1"
        eyebrow={t('experience.eyebrow')}
        title={t('experience.title')}
        subtitle={t('experience.subtitle')}
      />

      {loading ? (
        <LoadingState label={t('states.loading')} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadExperiencias()} />
      ) : experiencias.length === 0 ? (
        <EmptyState title={t('experience.emptyTitle')} description={t('experience.emptyDesc')} />
      ) : (
        <div className="space-y-8">
          {tiposDisponibles.length > 1 && (
            <div className="flex flex-wrap gap-2">
              <FilterButton
                active={tipoActivo === 'todas'}
                onClick={() => setTipoActivo('todas')}
              >
                {t('experience.all')}
              </FilterButton>
              {tiposDisponibles.map((tipo) => (
                <FilterButton
                  key={tipo}
                  active={tipoActivo === tipo}
                  onClick={() => setTipoActivo(tipo)}
                >
                  {t(`expTypes.${tipo}`, { defaultValue: tipo })}
                </FilterButton>
              ))}
            </div>
          )}

          {/* Lista editorial con riel vertical retro y nodos cuadrados */}
          <ol className="relative ml-2 space-y-6 border-l-2 border-[var(--border-strong)] pl-6 sm:pl-8">
            {filtradas.map((exp, idx) => (
              <m.li
                key={exp.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: Math.min(idx * 0.04, 0.16),
                  ease: EASE_EDITORIAL,
                }}
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-6 -left-[calc(1.5rem+7px)] h-3 w-3 rounded-[1px] border-2 border-[var(--retro-border-ink)] bg-[var(--accent)] sm:-left-[calc(2rem+7px)]"
                />
                <Card padding="md" className="grid gap-4 md:grid-cols-12 md:gap-8">
                  <div className="space-y-2.5 md:col-span-4">
                    <p className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)]">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{formatRangoFechas(exp.fecha_inicio, exp.fecha_fin, lang)}</span>
                    </p>
                    <div>
                      <Badge
                        variant={
                          exp.tipo === 'freelance' || exp.tipo === 'laboral' ? 'gold' : 'accent'
                        }
                      >
                        {t(`expTypes.${exp.tipo}`, { defaultValue: exp.tipo })}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-4 md:col-span-8">
                    <div>
                      <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                        {exp.rol}
                      </h2>
                      <div className="mt-1 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                        <Briefcase className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                        <span>{exp.empresa_o_proyecto}</span>
                      </div>
                    </div>

                    {exp.descripcion && (
                      <p className="max-w-[65ch] whitespace-pre-line text-[15px] leading-[1.68] text-[var(--text-secondary)]">
                        {exp.descripcion}
                      </p>
                    )}

                    {exp.logros && (
                      <div className="rounded-[2px] border-2 border-[var(--border)] bg-[var(--bg)] p-4">
                        <h3 className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-[0.03em] text-[var(--text-muted)]" style={{ fontStretch: '100%' }}>
                          {t('experience.keyAchievements')}
                        </h3>
                        <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                          {exp.logros}
                        </p>
                      </div>
                    )}

                    {exp.tecnologias?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {exp.tecnologias.map((tec) => (
                          <Badge key={tec.id} variant="neutral">
                            {tec.nombre}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </Card>
              </m.li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
