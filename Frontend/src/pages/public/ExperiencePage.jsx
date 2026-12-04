import { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, Calendar } from 'lucide-react';
import { getExperiencias } from '../../lib/api.js';
import { formatRangoFechas, TIPO_EXPERIENCIA_LABELS } from '../../lib/format.js';
import { MotionSection } from '../../components/ui/MotionSection.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

export default function ExperiencePage() {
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
        setError(err.message || 'No se pudo cargar la experiencia');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadExperiencias(controller.signal);
    return () => controller.abort();
  }, [loadExperiencias]);

  const tiposDisponibles = useMemo(() => {
    const set = new Set(experiencias.map((e) => e.tipo).filter(Boolean));
    return ['laboral', 'freelance', 'personal'].filter((t) => set.has(t));
  }, [experiencias]);

  const filtradas = useMemo(() => {
    if (tipoActivo === 'todas') return experiencias;
    return experiencias.filter((e) => e.tipo === tipoActivo);
  }, [experiencias, tipoActivo]);

  return (
    <MotionSection>
      <PageHeader
        eyebrow="Trayectoria"
        title="Experiencia"
        subtitle="Proyectos profesionales, auditorías freelance y desarrollo técnico."
      />

      {loading ? (
        <LoadingState label="Cargando experiencia..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadExperiencias()} />
      ) : experiencias.length === 0 ? (
        <EmptyState
          title="Sin experiencias registradas"
          description="La trayectoria profesional aparecerá aquí en cuanto se agreguen registros."
        />
      ) : (
        <div className="space-y-8">
          {tiposDisponibles.length > 1 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTipoActivo('todas')}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  tipoActivo === 'todas'
                    ? 'bg-[#D33636] text-[#F3F0EA]'
                    : 'border border-[#2A2A2A] bg-[#171717] text-[#B5AFA4] hover:border-[#E6B766]/50 hover:text-[#F3F0EA]'
                }`}
              >
                Todas
              </button>
              {tiposDisponibles.map((tipo) => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => setTipoActivo(tipo)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    tipoActivo === tipo
                      ? 'bg-[#D33636] text-[#F3F0EA]'
                      : 'border border-[#2A2A2A] bg-[#171717] text-[#B5AFA4] hover:border-[#E6B766]/50 hover:text-[#F3F0EA]'
                  }`}
                >
                  {TIPO_EXPERIENCIA_LABELS[tipo] || tipo}
                </button>
              ))}
            </div>
          )}

          <ol className="relative space-y-6 border-l border-[#2A2A2A] pl-6">
            {filtradas.map((exp) => (
              <li
                key={exp.id}
                className="relative rounded-xl border border-[#242424] bg-[#171717] p-6 transition hover:border-[#E6B766]/50"
              >
                <span
                  className="absolute top-7 -left-[31px] flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[#E6B766] bg-[#131313]"
                  aria-hidden="true"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D33636]" />
                </span>

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#F3F0EA]">
                      {exp.rol}
                    </h2>
                    <div className="mt-1 flex items-center gap-2 text-sm text-[#E6B766]">
                      <Briefcase className="h-3.5 w-3.5 shrink-0" />
                      <span>{exp.empresa_o_proyecto}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#E6B766]/40 bg-[#1B1712] px-3 py-1 text-[11px] font-medium text-[#E6B766] uppercase">
                      {TIPO_EXPERIENCIA_LABELS[exp.tipo] || exp.tipo}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#B5AFA4]">
                      <Calendar className="h-3.5 w-3.5 text-[#D33636]" />
                      {formatRangoFechas(exp.fecha_inicio, exp.fecha_fin)}
                    </span>
                  </div>
                </div>

                {exp.descripcion && (
                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#E2DDD4]">
                    {exp.descripcion}
                  </p>
                )}

                {exp.logros && (
                  <div className="mt-4 rounded-lg border border-[#252525] bg-[#131313] p-4">
                    <h3 className="mb-1.5 text-xs font-semibold tracking-wider text-[#E6B766] uppercase">
                      Logros clave
                    </h3>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#CFC9BE]">
                      {exp.logros}
                    </p>
                  </div>
                )}

                {exp.tecnologias?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {exp.tecnologias.map((tec) => (
                      <span
                        key={tec.id}
                        className="rounded-md border border-[#2A2A2A] bg-[#131313] px-2.5 py-1 text-xs text-[#CFC9BE]"
                      >
                        {tec.nombre}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </MotionSection>
  );
}
