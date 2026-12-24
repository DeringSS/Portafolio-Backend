import { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, Calendar } from 'lucide-react';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getExperiencias } from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { useCurrentLang } from '../../lib/routes.js';
import { Badge } from '../../components/ui/Badge.jsx';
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
              <button
                type="button"
                onClick={() => setTipoActivo('todas')}
                aria-pressed={tipoActivo === 'todas'}
                className={`min-h-9 rounded-[2px] px-3.5 py-1.5 text-xs font-medium transition-colors active:scale-[0.97] ${
                  tipoActivo === 'todas'
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                    : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t('experience.all')}
              </button>
              {tiposDisponibles.map((tipo) => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => setTipoActivo(tipo)}
                  aria-pressed={tipoActivo === tipo}
                  className={`min-h-9 rounded-[2px] px-3.5 py-1.5 text-xs font-medium transition-colors active:scale-[0.97] ${
                    tipoActivo === tipo
                      ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t(`expTypes.${tipo}`, { defaultValue: tipo })}
                </button>
              ))}
            </div>
          )}

          {/* Lista editorial suiza en dos columnas con separadores limpios */}
          <ol className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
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
                className="grid gap-4 py-8 md:grid-cols-12 md:gap-8"
              >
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
                    <div className="rounded-[2px] border border-[var(--border)] bg-[var(--surface)] p-4">
                      <h3 className="mb-1.5 font-sans text-xs font-semibold text-[var(--text-muted)]" style={{ fontStretch: '100%' }}>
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
              </m.li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
