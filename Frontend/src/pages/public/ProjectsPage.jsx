import { useCallback, useEffect, useMemo, useState } from 'react';
import { Filter, X } from 'lucide-react';
import { getProyectos } from '../../lib/api.js';
import { MotionSection } from '../../components/ui/MotionSection.jsx';
import { ProjectCard } from '../../components/ui/ProjectCard.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

export default function ProjectsPage() {
  const [proyectos, setProyectos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoriaActiva, setCategoriaActiva] = useState('todas');
  const [techActiva, setTechActiva] = useState('todas');

  const loadProyectos = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProyectos({}, signal);
      setProyectos(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'No se pudieron cargar los proyectos');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProyectos(controller.signal);
    return () => controller.abort();
  }, [loadProyectos]);

  const categorias = useMemo(() => {
    const set = new Set(proyectos.map((p) => p.categoria).filter(Boolean));
    return Array.from(set);
  }, [proyectos]);

  const tecnologiasDisponibles = useMemo(() => {
    const map = new Map();
    proyectos.forEach((p) => {
      (p.tecnologias || []).forEach((t) => {
        if (!map.has(t.id)) map.set(t.id, t);
      });
    });
    return Array.from(map.values()).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [proyectos]);

  const proyectosFiltrados = useMemo(() => {
    return proyectos.filter((p) => {
      const matchCat = categoriaActiva === 'todas' || p.categoria === categoriaActiva;
      const matchTech =
        techActiva === 'todas' || (p.tecnologias || []).some((t) => t.id === techActiva);
      return matchCat && matchTech;
    });
  }, [proyectos, categoriaActiva, techActiva]);

  const hayFiltros = categoriaActiva !== 'todas' || techActiva !== 'todas';

  return (
    <MotionSection>
      <PageHeader
        eyebrow="Casos de estudio"
        title="Proyectos"
        subtitle="Auditorías, herramientas y desarrollos enfocados en seguridad ofensiva y defensa."
      />

      {loading ? (
        <LoadingState label="Cargando proyectos..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadProyectos()} />
      ) : proyectos.length === 0 ? (
        <EmptyState
          title="Sin proyectos publicados"
          description="Aún no hay proyectos públicos registrados en el portafolio."
        />
      ) : (
        <div className="space-y-8">
          {/* Barra de filtros */}
          <div className="space-y-4 rounded-xl border border-[#242424] bg-[#171717] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#E6B766] uppercase">
                <Filter className="h-3.5 w-3.5 text-[#D33636]" />
                <span>Filtrar proyectos</span>
              </div>

              {hayFiltros && (
                <button
                  type="button"
                  onClick={() => {
                    setCategoriaActiva('todas');
                    setTechActiva('todas');
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[#D33636] hover:underline"
                >
                  <X className="h-3.5 w-3.5" />
                  Limpiar filtros
                </button>
              )}
            </div>

            {categorias.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCategoriaActiva('todas')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    categoriaActiva === 'todas'
                      ? 'bg-[#D33636] text-[#F3F0EA]'
                      : 'border border-[#2A2A2A] bg-[#131313] text-[#B5AFA4] hover:border-[#E6B766]/50 hover:text-[#F3F0EA]'
                  }`}
                >
                  Todas
                </button>
                {categorias.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoriaActiva(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      categoriaActiva === cat
                        ? 'bg-[#D33636] text-[#F3F0EA]'
                        : 'border border-[#2A2A2A] bg-[#131313] text-[#B5AFA4] hover:border-[#E6B766]/50 hover:text-[#F3F0EA]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {tecnologiasDisponibles.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-[#222222] pt-3">
                <span className="text-xs text-[#8E887E]">Tecnología:</span>
                <button
                  type="button"
                  onClick={() => setTechActiva('todas')}
                  className={`rounded-md px-2.5 py-1 text-xs transition ${
                    techActiva === 'todas'
                      ? 'border border-[#E6B766] bg-[#E6B766]/15 text-[#E6B766]'
                      : 'border border-[#262626] bg-[#131313] text-[#B5AFA4] hover:text-[#F3F0EA]'
                  }`}
                >
                  Todas
                </button>
                {tecnologiasDisponibles.map((tec) => (
                  <button
                    key={tec.id}
                    type="button"
                    onClick={() => setTechActiva(tec.id)}
                    className={`rounded-md px-2.5 py-1 text-xs transition ${
                      techActiva === tec.id
                        ? 'border border-[#E6B766] bg-[#E6B766]/15 text-[#E6B766]'
                        : 'border border-[#262626] bg-[#131313] text-[#B5AFA4] hover:text-[#F3F0EA]'
                    }`}
                  >
                    {tec.nombre}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Resultados */}
          {proyectosFiltrados.length === 0 ? (
            <EmptyState
              title="Sin coincidencias"
              description="No hay proyectos que coincidan con los filtros seleccionados."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setCategoriaActiva('todas');
                    setTechActiva('todas');
                  }}
                  className="mt-2 rounded-lg border border-[#E6B766]/60 px-4 py-2 text-xs font-medium text-[#E6B766] hover:bg-[#E6B766]/10"
                >
                  Restablecer filtros
                </button>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {proyectosFiltrados.map((proyecto) => (
                <ProjectCard key={proyecto.id} proyecto={proyecto} />
              ))}
            </div>
          )}
        </div>
      )}
    </MotionSection>
  );
}
