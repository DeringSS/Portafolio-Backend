import { useCallback, useEffect, useMemo, useState } from 'react';
import { Shield } from 'lucide-react';
import { getHabilidades } from '../../lib/api.js';
import {
  CATEGORIA_LABELS,
  CATEGORIA_ORDER,
  TIPO_TECNOLOGIA_LABELS,
  TIPO_TECNOLOGIA_ORDER,
} from '../../lib/format.js';
import { motion } from 'framer-motion';
import { MotionSection } from '../../components/ui/MotionSection.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

export default function SkillsPage() {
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
        setError(err.message || 'No se pudieron cargar las habilidades');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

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
    return TIPO_TECNOLOGIA_ORDER.filter((t) => set.has(t));
  }, [habilidades]);

  const grupos = useMemo(() => {
    const cats =
      categoriaActiva === 'todas'
        ? categoriasPresentes
        : categoriasPresentes.filter((c) => c === categoriaActiva);

    return cats
      .map((cat) => ({
        categoria: cat,
        label: CATEGORIA_LABELS[cat] || cat,
        items: habilidades.filter(
          (h) => h.categoria === cat && (tipoActivo === 'todos' || h.tipo === tipoActivo)
        ),
      }))
      .filter((grupo) => grupo.items.length > 0);
  }, [habilidades, categoriasPresentes, categoriaActiva, tipoActivo]);

  return (
    <MotionSection>
      <PageHeader
        eyebrow="Capacidades técnicas"
        title="Habilidades"
        subtitle="Competencias aplicadas en auditoría de seguridad, infraestructura y desarrollo."
      />

      {loading ? (
        <LoadingState label="Cargando habilidades..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadHabilidades()} />
      ) : habilidades.length === 0 ? (
        <EmptyState
          title="Sin habilidades registradas"
          description="Las habilidades aparecerán aquí cuando se publiquen desde el panel."
        />
      ) : (
        <div className="space-y-8">
          {(categoriasPresentes.length > 1 || tiposPresentes.length > 1) && (
            <div className="space-y-3 rounded-xl border border-[#242424] bg-[#161616] p-4">
              {categoriasPresentes.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-xs font-medium tracking-wider text-[#B5AFA4] uppercase">
                    Área:
                  </span>
                  <button
                    type="button"
                    onClick={() => setCategoriaActiva('todas')}
                    className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                      categoriaActiva === 'todas'
                        ? 'bg-[#D33636] text-[#F3F0EA]'
                        : 'border border-[#2A2A2A] bg-[#171717] text-[#B5AFA4] hover:border-[#E6B766]/50 hover:text-[#F3F0EA]'
                    }`}
                  >
                    Todas
                  </button>
                  {categoriasPresentes.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoriaActiva(cat)}
                      className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                        categoriaActiva === cat
                          ? 'bg-[#D33636] text-[#F3F0EA]'
                          : 'border border-[#2A2A2A] bg-[#171717] text-[#B5AFA4] hover:border-[#E6B766]/50 hover:text-[#F3F0EA]'
                      }`}
                    >
                      {CATEGORIA_LABELS[cat] || cat}
                    </button>
                  ))}
                </div>
              )}

              {tiposPresentes.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 border-t border-[#222222] pt-3">
                  <span className="mr-1 text-xs font-medium tracking-wider text-[#B5AFA4] uppercase">
                    Tipo:
                  </span>
                  <button
                    type="button"
                    onClick={() => setTipoActivo('todos')}
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                      tipoActivo === 'todos'
                        ? 'border border-[#E6B766]/70 bg-[#E6B766]/10 text-[#E6B766]'
                        : 'border border-[#2A2A2A] bg-[#171717] text-[#B5AFA4] hover:border-[#E6B766]/40 hover:text-[#F3F0EA]'
                    }`}
                  >
                    Todos
                  </button>
                  {tiposPresentes.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTipoActivo(t)}
                      className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                        tipoActivo === t
                          ? 'border border-[#E6B766]/70 bg-[#E6B766]/10 text-[#E6B766]'
                          : 'border border-[#2A2A2A] bg-[#171717] text-[#B5AFA4] hover:border-[#E6B766]/40 hover:text-[#F3F0EA]'
                      }`}
                    >
                      {TIPO_TECNOLOGIA_LABELS[t] || t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {grupos.length === 0 ? (
            <div className="rounded-xl border border-[#242424] bg-[#171717] p-8 text-center">
              <p className="text-sm text-[#B5AFA4]">
                No hay habilidades registradas con esa combinación de Área y Tipo.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoriaActiva('todas');
                  setTipoActivo('todos');
                }}
                className="mt-4 rounded-lg border border-[#E6B766]/60 px-4 py-1.5 text-xs font-medium text-[#E6B766] transition hover:bg-[#E6B766]/10"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              {grupos.map((grupo) => (
                <section key={grupo.categoria} className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-[#242424] pb-2">
                    <Shield className="h-4 w-4 text-[#D33636]" />
                    <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#E6B766]">
                      {grupo.label}
                    </h2>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {grupo.items.map((hab) => (
                      <div
                        key={hab.id}
                        className="flex flex-col justify-between rounded-xl border border-[#242424] bg-[#171717] p-5 transition hover:border-[#E6B766]/50"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {hab.icono_url && (
                              <img
                                src={hab.icono_url}
                                alt=""
                                loading="lazy"
                                className="h-7 w-7 rounded-md border border-[#2A2A2A] bg-[#131313] object-contain p-1"
                              />
                            )}
                            <div>
                              <h3 className="text-base font-medium text-[#F3F0EA]">
                                {hab.nombre}
                              </h3>
                              {hab.tipo && (
                                <span className="mt-1 inline-block rounded-md border border-[#2C2C2C] bg-[#131313] px-2 py-0.5 text-[11px] text-[#B5AFA4]">
                                  {TIPO_TECNOLOGIA_LABELS[hab.tipo] || hab.tipo}
                                </span>
                              )}
                            </div>
                          </div>

                          {hab.anos_uso !== null && hab.anos_uso !== undefined && (
                            <span className="shrink-0 text-xs text-[#B5AFA4]">
                              {hab.anos_uso} {hab.anos_uso === 1 ? 'año' : 'años'}
                            </span>
                          )}
                        </div>

                        {hab.nivel !== null && hab.nivel !== undefined && (
                          <div className="mt-4">
                            <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#B5AFA4]">
                              <span>Dominio</span>
                              <span className="text-[#E6B766]">{hab.nivel} / 5</span>
                            </div>
                            <div
                              className="grid grid-cols-5 gap-1.5"
                              role="progressbar"
                              aria-label={`Nivel de ${hab.nombre}`}
                              aria-valuemin={1}
                              aria-valuemax={5}
                              aria-valuenow={hab.nivel}
                            >
                              {[1, 2, 3, 4, 5].map((step) => (
                                <span
                                  key={step}
                                  className="h-1.5 overflow-hidden rounded-full bg-[#2A2A2A]"
                                >
                                  {step <= hab.nivel && (
                                    <motion.span
                                      initial={{ scaleX: 0 }}
                                      whileInView={{ scaleX: 1 }}
                                      viewport={{ once: true, amount: 0.3 }}
                                      transition={{ duration: 0.3, delay: step * 0.05, ease: 'easeOut' }}
                                      className="block h-full w-full origin-left rounded-full bg-[#E6B766]"
                                    />
                                  )}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}
    </MotionSection>
  );
}
