import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { getProyectos } from '../../lib/api.js';
import { MotionSection } from '../../components/ui/MotionSection.jsx';
import { ProjectCard } from '../../components/ui/ProjectCard.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export default function ProjectsPage() {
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

  const techMap = useMemo(() => {
    const map = new Map();
    tecnologiasDisponibles.forEach((t) => map.set(t.id, t));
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
        const idsProyecto = new Set((p.tecnologias || []).map((t) => t.id));
        const matchAllTechs = techsActivas.every((id) => idsProyecto.has(id));
        if (!matchAllTechs) return false;
      }

      if (query) {
        const techNames = (p.tecnologias || []).map((t) => t.nombre).join(' ');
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
        <div className="space-y-6">
          {/* Barra compacta: Buscador + Botón Filtros + Contador */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8E887E]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar proyecto o tecnología (ej. JWT, React, Blender)..."
                aria-label="Buscar proyecto o tecnología"
                className="w-full rounded-lg border border-[#262626] bg-[#171717] py-2.5 pr-9 pl-10 text-sm text-[#F3F0EA] placeholder-[#757068] transition focus:border-[#E6B766] focus:outline-none"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#8E887E] transition hover:text-[#F3F0EA]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                type="button"
                onClick={() => setFiltrosAbiertos((prev) => !prev)}
                aria-expanded={filtrosAbiertos}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
                  filtrosAbiertos || cantidadFiltrosPanel > 0
                    ? 'border-[#E6B766]/70 bg-[#1B1712] text-[#E6B766]'
                    : 'border-[#262626] bg-[#171717] text-[#CFC9BE] hover:border-[#E6B766]/50 hover:text-[#F3F0EA]'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filtros</span>
                {cantidadFiltrosPanel > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D33636] px-1.5 text-[11px] font-semibold text-[#F3F0EA]">
                    {cantidadFiltrosPanel}
                  </span>
                )}
              </button>

              <span className="text-xs whitespace-nowrap text-[#8E887E]">
                {proyectosFiltrados.length}{' '}
                {proyectosFiltrados.length === 1 ? 'proyecto' : 'proyectos'}
              </span>
            </div>
          </div>

          {/* Panel desplegable de filtros */}
          <AnimatePresence>
            {filtrosAbiertos && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="space-y-4 rounded-xl border border-[#262626] bg-[#171717] p-5">
                  {categorias.length > 0 && (
                    <div>
                      <p className="mb-2.5 text-xs font-medium tracking-wider text-[#E6B766] uppercase">
                        Categoría
                      </p>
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
                    </div>
                  )}

                  {tecnologiasDisponibles.length > 0 && (
                    <div className="border-t border-[#222222] pt-4">
                      <p className="mb-2.5 text-xs font-medium tracking-wider text-[#E6B766] uppercase">
                        Tecnologías <span className="text-[#8E887E] lowercase">(selección múltiple)</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {tecnologiasDisponibles.map((tec) => {
                          const active = techsActivas.includes(tec.id);
                          return (
                            <button
                              key={tec.id}
                              type="button"
                              onClick={() => toggleTech(tec.id)}
                              className={`rounded-md px-2.5 py-1 text-xs transition ${
                                active
                                  ? 'border border-[#E6B766] bg-[#E6B766]/15 text-[#E6B766]'
                                  : 'border border-[#262626] bg-[#131313] text-[#B5AFA4] hover:border-[#3A3A3A] hover:text-[#F3F0EA]'
                              }`}
                            >
                              {tec.nombre}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-[#222222] pt-3 text-xs">
                    <button
                      type="button"
                      onClick={limpiarTodo}
                      disabled={!hayCualquierFiltro}
                      className="text-[#D33636] transition hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Limpiar filtros
                    </button>
                    <button
                      type="button"
                      onClick={() => setFiltrosAbiertos(false)}
                      className="rounded-md border border-[#2C2C2C] bg-[#131313] px-3 py-1.5 text-[#F3F0EA] transition hover:border-[#E6B766]"
                    >
                      Listo
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chips activos removibles cuando hay filtros aplicados */}
          {cantidadFiltrosPanel > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#8E887E]">Activos:</span>
              {categoriaActiva !== 'todas' && (
                <button
                  type="button"
                  onClick={() => setCategoriaActiva('todas')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D33636]/50 bg-[#1F1414] px-3 py-1 text-[#F3F0EA] transition hover:border-[#D33636]"
                >
                  <span>{categoriaActiva}</span>
                  <X className="h-3 w-3 text-[#D33636]" />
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
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E6B766]/50 bg-[#1B1712] px-2.5 py-1 text-[#E6B766] transition hover:border-[#E6B766]"
                  >
                    <span>{tec.nombre}</span>
                    <X className="h-3 w-3" />
                  </button>
                );
              })}
              <button
                type="button"
                onClick={limpiarTodo}
                className="ml-1 text-[#B5AFA4] underline hover:text-[#F3F0EA]"
              >
                Quitar todo
              </button>
            </div>
          )}

          {/* Resultados */}
          {proyectosFiltrados.length === 0 ? (
            <EmptyState
              title="Sin coincidencias"
              description="No hay proyectos que coincidan con tu búsqueda o filtros seleccionados."
              action={
                <button
                  type="button"
                  onClick={limpiarTodo}
                  className="mt-2 rounded-lg border border-[#E6B766]/60 px-4 py-2 text-xs font-medium text-[#E6B766] hover:bg-[#E6B766]/10"
                >
                  Restablecer búsqueda y filtros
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
