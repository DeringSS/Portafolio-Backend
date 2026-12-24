import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getProyectos } from '../../lib/api.js';
import { CATEGORIAS_PROYECTO } from '../../lib/format.js';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import {
  DURATION,
  EASE_EDITORIAL,
} from '../../components/ui/MotionPrimitives.jsx';
import { ProjectCard } from '../../components/ui/ProjectCard.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateViews.jsx';

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export default function ProjectsPage() {
  const { t } = useTranslation();
  const [proyectos, setProyectos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('todas');
  const [techsActivas, setTechsActivas] = useState([]);
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);

  const loadProyectos = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProyectos({}, signal);
      setProyectos(Array.isArray(data) ? data : []);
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
    loadProyectos(controller.signal);
    return () => controller.abort();
  }, [loadProyectos]);

  const categorias = useMemo(() => {
    const set = new Set(proyectos.map((p) => p.categoria).filter(Boolean));
    const ordered = CATEGORIAS_PROYECTO.filter((c) => set.has(c));
    const extras = Array.from(set).filter((c) => !CATEGORIAS_PROYECTO.includes(c));
    return [...ordered, ...extras];
  }, [proyectos]);

  const tecnologiasDisponibles = useMemo(() => {
    const map = new Map();
    proyectos.forEach((p) => {
      (p.tecnologias || []).forEach((tec) => {
        if (!map.has(tec.id)) map.set(tec.id, tec);
      });
    });
    return Array.from(map.values()).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [proyectos]);

  const techMap = useMemo(() => {
    const map = new Map();
    tecnologiasDisponibles.forEach((tec) => map.set(tec.id, tec));
    return map;
  }, [tecnologiasDisponibles]);

  const toggleTech = (id) => {
    setTechsActivas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const limpiarTodo = () => {
    setBusqueda('');
    setCategoriaActiva('todas');
    setTechsActivas([]);
  };

  const proyectosFiltrados = useMemo(() => {
    const query = normalizeText(busqueda.trim());

    return proyectos.filter((p) => {
      const matchCat = categoriaActiva === 'todas' || p.categoria === categoriaActiva;
      if (!matchCat) return false;

      if (techsActivas.length > 0) {
        const idsProyecto = new Set((p.tecnologias || []).map((tec) => tec.id));
        const matchAllTechs = techsActivas.every((id) => idsProyecto.has(id));
        if (!matchAllTechs) return false;
      }

      if (query) {
        const techNames = (p.tecnologias || []).map((tec) => tec.nombre).join(' ');
        const haystack = normalizeText(
          `${p.titulo} ${p.descripcion_corta} ${p.categoria} ${techNames}`
        );
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [proyectos, busqueda, categoriaActiva, techsActivas]);

  const cantidadFiltrosPanel =
    (categoriaActiva !== 'todas' ? 1 : 0) + techsActivas.length;
  const hayCualquierFiltro = cantidadFiltrosPanel > 0 || busqueda.trim() !== '';

  return (
    <div>
      <SectionHeading
        as="h1"
        eyebrow={t('projects.eyebrow')}
        title={t('projects.title')}
        subtitle={t('projects.subtitle')}
      />

      {loading ? (
        <LoadingState label={t('states.loading')} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadProyectos()} />
      ) : proyectos.length === 0 ? (
        <EmptyState title={t('projects.emptyTitle')} description={t('projects.emptyDesc')} />
      ) : (
        <div className="space-y-6">
          {/* Barra compacta: buscador + botón filtros + contador */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder={t('projects.searchPlaceholder')}
                aria-label={t('projects.searchLabel')}
                className="h-10 w-full rounded-[4px] border border-[var(--border)] bg-[var(--surface-elevated)] pr-9 pl-10 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-colors focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30 focus-visible:outline-none"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda('')}
                  aria-label={t('projects.clearSearch')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                type="button"
                onClick={() => setFiltrosAbiertos((prev) => !prev)}
                aria-expanded={filtrosAbiertos}
                className={`inline-flex h-10 items-center gap-2 rounded-[4px] border px-3.5 text-sm font-medium transition-colors active:scale-[0.97] ${
                  filtrosAbiertos || cantidadFiltrosPanel > 0
                    ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>{t('projects.filters')}</span>
                {cantidadFiltrosPanel > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--cta-bg)] px-1.5 font-mono text-[11px] font-medium text-[var(--cta-text)]">
                    {cantidadFiltrosPanel}
                  </span>
                )}
              </button>

              <span className="font-mono text-xs whitespace-nowrap text-[var(--text-muted)] tabular-nums">
                {proyectosFiltrados.length}{' '}
                {proyectosFiltrados.length === 1
                  ? t('projects.countSingular')
                  : t('projects.countPlural')}
              </span>
            </div>
          </div>

          {/* Panel desplegable de filtros */}
          <AnimatePresence>
            {filtrosAbiertos && (
              <m.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: DURATION.fast, ease: EASE_EDITORIAL }}
              >
                <Card padding="md" className="space-y-5">
                  {categorias.length > 0 && (
                    <div>
                      <p className="mb-2.5 font-mono text-xs tracking-[0.08em] text-[var(--text-muted)] uppercase">
                        {t('projects.categoryLabel')}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setCategoriaActiva('todas')}
                          aria-pressed={categoriaActiva === 'todas'}
                          className={`min-h-9 rounded-md px-3 py-1.5 text-xs font-medium transition-colors active:scale-[0.97] ${
                            categoriaActiva === 'todas'
                              ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                              : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {t('projects.all')}
                        </button>
                        {categorias.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setCategoriaActiva(cat)}
                            aria-pressed={categoriaActiva === cat}
                            className={`min-h-9 rounded-md px-3 py-1.5 text-xs font-medium transition-colors active:scale-[0.97] ${
                              categoriaActiva === cat
                                ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                                : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {t(`projectCategories.${cat}`, { defaultValue: cat })}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {tecnologiasDisponibles.length > 0 && (
                    <div className="border-t border-[var(--border)] pt-4">
                      <p className="mb-2.5 font-mono text-xs tracking-[0.08em] text-[var(--text-muted)] uppercase">
                        {t('projects.technologiesLabel')}{' '}
                        <span className="text-[var(--text-muted)] normal-case">
                          {t('projects.multiSelectHint')}
                        </span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {tecnologiasDisponibles.map((tec) => {
                          const active = techsActivas.includes(tec.id);
                          return (
                            <button
                              key={tec.id}
                              type="button"
                              onClick={() => toggleTech(tec.id)}
                              aria-pressed={active}
                              className={`min-h-9 rounded-md px-3 py-1 font-mono text-xs transition-colors active:scale-[0.97] ${
                                active
                                  ? 'border border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent-text)]'
                                  : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              {tec.nombre}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-[var(--border)] pt-3.5 text-xs">
                    <button
                      type="button"
                      onClick={limpiarTodo}
                      disabled={!hayCualquierFiltro}
                      className="font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {t('projects.clearFilters')}
                    </button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setFiltrosAbiertos(false)}
                    >
                      {t('projects.done')}
                    </Button>
                  </div>
                </Card>
              </m.div>
            )}
          </AnimatePresence>

          {/* Chips activos removibles */}
          {cantidadFiltrosPanel > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-[var(--text-muted)]">{t('projects.activeLabel')}</span>
              {categoriaActiva !== 'todas' && (
                <button
                  type="button"
                  onClick={() => setCategoriaActiva('todas')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                >
                  <span>
                    {t(`projectCategories.${categoriaActiva}`, { defaultValue: categoriaActiva })}
                  </span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              {techsActivas.map((id) => {
                const tec = techMap.get(id);
                if (!tec) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleTech(id)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-2.5 py-1 font-mono text-[var(--text-primary)] transition-colors hover:border-[var(--text-muted)]"
                  >
                    <span>{tec.nombre}</span>
                    <X className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
                  </button>
                );
              })}
              <button
                type="button"
                onClick={limpiarTodo}
                className="ml-1 text-[var(--text-secondary)] underline transition-colors hover:text-[var(--text-primary)]"
              >
                {t('projects.clearAll')}
              </button>
            </div>
          )}

          {/* Resultados */}
          {proyectosFiltrados.length === 0 ? (
            <EmptyState
              title={t('projects.noMatchTitle')}
              description={t('projects.noMatchDesc')}
              action={
                <Button variant="secondary" size="sm" onClick={limpiarTodo} className="mt-2">
                  {t('projects.resetFilters')}
                </Button>
              }
            />
          ) : (
            <div
              className={
                proyectosFiltrados.length === 2 || proyectosFiltrados.length === 4
                  ? 'grid gap-6 md:grid-cols-2'
                  : 'grid gap-6 md:grid-cols-2 lg:grid-cols-3'
              }
            >
              {proyectosFiltrados.map((proyecto, idx) => (
                <m.div
                  key={proyecto.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.24,
                    delay: Math.min(idx * 0.035, 0.21),
                    ease: EASE_EDITORIAL,
                  }}
                  className="flex"
                >
                  <ProjectCard proyecto={proyecto} />
                </m.div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
