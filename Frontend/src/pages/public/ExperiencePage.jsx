import { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getExperiencias } from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { useCurrentLang } from '../../lib/routes.js';
import { Badge } from '../../components/ui/Badge.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EASE_EDITORIAL, Reveal } from '../../components/ui/MotionPrimitives.jsx';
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
    <Reveal>
      <SectionHeading
        as="h1"
        index="01 /"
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
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  tipoActivo === 'todas'
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                    : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t('experience.all')}
              </button>
              {tiposDisponibles.map((tipo) => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => setTipoActivo(tipo)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    tipoActivo === tipo
                      ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t(`expTypes.${tipo}`, { defaultValue: tipo })}
                </button>
              ))}
            </div>
          )}

          <ol className="relative space-y-6 border-l border-[var(--border)] pl-6 sm:pl-8">
            {filtradas.map((exp, idx) => (
              <motion.li
                key={exp.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.28,
                  delay: Math.min(idx * 0.05, 0.2),
                  ease: EASE_EDITORIAL,
                }}
                className="relative"
              >
                <span
                  className={`absolute top-7 -left-[29px] h-2.5 w-2.5 rounded-full ring-4 ring-[var(--bg)] sm:-left-[37px] ${
                    exp.tipo === 'freelance' || exp.tipo === 'laboral'
                      ? 'bg-[var(--gold-bright)]'
                      : 'bg-[var(--accent)]'
                  }`}
                  aria-hidden="true"
                />

                <Card padding="md" className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                        {exp.rol}
                      </h2>
                      <div className="mt-1 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                        <Briefcase className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                        <span>{exp.empresa_o_proyecto}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Badge
                        variant={
                          exp.tipo === 'freelance' || exp.tipo === 'laboral'
                            ? 'goldSolid'
                            : 'accent'
                        }
                      >
                        {t(`expTypes.${exp.tipo}`, { defaultValue: exp.tipo })}
                      </Badge>
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)]">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatRangoFechas(exp.fecha_inicio, exp.fecha_fin, lang)}
                      </span>
                    </div>
                  </div>

                  {exp.descripcion && (
                    <p className="max-w-[68ch] whitespace-pre-line text-sm leading-[1.65] text-[var(--text-secondary)]">
                      {exp.descripcion}
                    </p>
                  )}

                  {exp.logros && (
                    <div className="border-l-2 border-[var(--accent)]/60 bg-[var(--surface-subtle)]/60 py-2.5 pr-4 pl-4 rounded-r-md">
                      <h3 className="mb-1.5 font-mono text-xs tracking-[0.06em] text-[var(--text-muted)] uppercase">
                        {t('experience.keyAchievements')}
                      </h3>
                      <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                        {exp.logros}
                      </p>
                    </div>
                  )}

                  {exp.tecnologias?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-3.5">
                      {exp.tecnologias.map((tec) => (
                        <Badge key={tec.id} variant="neutral">
                          {tec.nombre}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>
              </motion.li>
            ))}
          </ol>
        </div>
      )}
    </Reveal>
  );
}
