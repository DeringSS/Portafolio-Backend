import { useCallback, useEffect, useMemo, useState } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getHabilidades } from '../../lib/api.js';
import { CATEGORIA_ORDER, TIPO_TECNOLOGIA_ORDER } from '../../lib/format.js';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { FilterButton } from '../../components/ui/FilterButton.jsx';
import { Reveal } from '../../components/ui/MotionPrimitives.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateViews.jsx';

export default function SkillsPage() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const [habilidades, setHabilidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoriaActiva, setCategoriaActiva] = useState('todas');
  const [tipoActivo, setTipoActivo] = useState('todos');

  const loadHabilidades = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getHabilidades(undefined, signal);
      setHabilidades(Array.isArray(data) ? data : []);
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
    loadHabilidades(controller.signal);
    return () => controller.abort();
  }, [loadHabilidades]);

  const categoriasPresentes = useMemo(() => {
    const set = new Set(habilidades.map((h) => h.categoria).filter(Boolean));
    return CATEGORIA_ORDER.filter((c) => set.has(c));
  }, [habilidades]);

  const tiposPresentes = useMemo(() => {
    const set = new Set(habilidades.map((h) => h.tipo).filter(Boolean));
    return TIPO_TECNOLOGIA_ORDER.filter((typeKey) => set.has(typeKey));
  }, [habilidades]);

  const grupos = useMemo(() => {
    const cats =
      categoriaActiva === 'todas'
        ? categoriasPresentes
        : categoriasPresentes.filter((c) => c === categoriaActiva);

    return cats
      .map((cat) => ({
        categoria: cat,
        label: t(`areas.${cat}`, { defaultValue: cat }),
        items: habilidades.filter(
          (h) => h.categoria === cat && (tipoActivo === 'todos' || h.tipo === tipoActivo)
        ),
      }))
      .filter((grupo) => grupo.items.length > 0);
  }, [habilidades, categoriasPresentes, categoriaActiva, tipoActivo, t]);

  return (
    <div>
      <SectionHeading
        as="h1"
        eyebrow={t('skills.eyebrow')}
        title={t('skills.title')}
        subtitle={t('skills.subtitle')}
      />

      {loading ? (
        <LoadingState label={t('states.loading')} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadHabilidades()} />
      ) : habilidades.length === 0 ? (
        <EmptyState title={t('skills.emptyTitle')} description={t('skills.emptyDesc')} />
      ) : (
        <div className="space-y-8">
          {(categoriasPresentes.length > 1 || tiposPresentes.length > 1) && (
            <Card padding="sm" className="space-y-3 sm:p-5">
              {categoriasPresentes.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-xs font-semibold text-[var(--text-muted)]">
                    {t('skills.areaLabel')}:
                  </span>
                  <FilterButton
                    active={categoriaActiva === 'todas'}
                    onClick={() => setCategoriaActiva('todas')}
                  >
                    {t('skills.allAreas')}
                  </FilterButton>
                  {categoriasPresentes.map((cat) => (
                    <FilterButton
                      key={cat}
                      active={categoriaActiva === cat}
                      onClick={() => setCategoriaActiva(cat)}
                    >
                      {t(`areas.${cat}`, { defaultValue: cat })}
                    </FilterButton>
                  ))}
                </div>
              )}

              {tiposPresentes.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                  <span className="mr-1 text-xs font-semibold text-[var(--text-muted)]">
                    {t('skills.typeLabel')}:
                  </span>
                  <FilterButton
                    variant="subtle"
                    active={tipoActivo === 'todos'}
                    onClick={() => setTipoActivo('todos')}
                  >
                    {t('skills.allTypes')}
                  </FilterButton>
                  {tiposPresentes.map((typeKey) => (
                    <FilterButton
                      key={typeKey}
                      variant="subtle"
                      active={tipoActivo === typeKey}
                      onClick={() => setTipoActivo(typeKey)}
                    >
                      {t(`techTypes.${typeKey}`, { defaultValue: typeKey })}
                    </FilterButton>
                  ))}
                </div>
              )}
            </Card>
          )}

          {grupos.length === 0 ? (
            <Card padding="lg" className="text-center">
              <p className="text-sm text-[var(--text-secondary)]">{t('skills.noMatch')}</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setCategoriaActiva('todas');
                  setTipoActivo('todos');
                }}
                className="mt-4"
              >
                {t('skills.clearFilters')}
              </Button>
            </Card>
          ) : (
            <div className="space-y-8">
              {grupos.map((grupo, idx) => (
                <Reveal key={grupo.categoria} delay={Math.min(idx * 0.04, 0.16)}>
                  <section className="space-y-4">
                  <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-2.5">
                    <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                      {grupo.label}
                    </h2>
                    <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                      {grupo.items.length}
                    </span>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {grupo.items.map((hab) => (
                      <Card key={hab.id} padding="sm" className="flex flex-col justify-between gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            {hab.icono_url && (
                              <img
                                src={hab.icono_url}
                                alt=""
                                width={28}
                                height={28}
                                loading="lazy"
                                decoding="async"
                                className="h-7 w-7 shrink-0 rounded border border-[var(--border)] bg-[var(--bg)] object-contain p-1"
                              />
                            )}
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                {hab.nombre}
                              </h3>
                              {hab.tipo && (
                                <div className="mt-1.5">
                                  <Badge variant="neutral">
                                    {t(`techTypes.${hab.tipo}`, { defaultValue: hab.tipo })}
                                  </Badge>
                                </div>
                              )}
                            </div>
                          </div>

                          {hab.anos_uso !== null && hab.anos_uso !== undefined && (
                            <span className="shrink-0 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                              {hab.anos_uso}{' '}
                              {hab.anos_uso === 1
                                ? t('skills.yearsSingular')
                                : t('skills.yearsPlural')}
                            </span>
                          )}
                        </div>

                        {hab.nivel !== null && hab.nivel !== undefined && (
                          <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
                            <span className="text-xs font-medium text-[var(--text-muted)]">
                              {t('skills.levelLabel')}
                            </span>
                            <div
                              className="flex items-center gap-1.5"
                              role="progressbar"
                              aria-label={`${hab.nombre} — ${hab.nivel}/5`}
                              aria-valuemin={1}
                              aria-valuemax={5}
                              aria-valuenow={hab.nivel}
                            >
                              {[1, 2, 3, 4, 5].map((step) => {
                                const filled = step <= hab.nivel;
                                return (
                                  <m.span
                                    key={step}
                                    initial={
                                      reduced || !filled ? undefined : { opacity: 0.25, scaleY: 0.55 }
                                    }
                                    whileInView={
                                      reduced || !filled ? undefined : { opacity: 1, scaleY: 1 }
                                    }
                                    viewport={{ once: true, amount: 0.3 }}
                                    transition={{
                                      duration: 0.2,
                                      delay: (step - 1) * 0.045,
                                    }}
                                    className={`h-2.5 w-3 origin-bottom rounded-[1px] border ${
                                      filled
                                        ? 'border-[var(--accent)] bg-[var(--accent)]'
                                        : 'border-[var(--border-strong)] bg-[var(--surface-subtle)]'
                                    }`}
                                  />
                                );
                              })}
                              <span className="ml-1.5 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                                {hab.nivel}/5
                              </span>
                            </div>
                          </div>
                        )}
                      </Card>
                    ))}
                  </div>
                </section>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
