import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Calendar, ExternalLink, GraduationCap } from 'lucide-react';
import { getEducaciones } from '../../lib/api.js';
import { formatRangoFechas, TIPO_EDUCACION_LABELS } from '../../lib/format.js';
import { MotionSection } from '../../components/ui/MotionSection.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

export default function EducationPage() {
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
        setError(err.message || 'No se pudo cargar la formación académica');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadEducacion(controller.signal);
    return () => controller.abort();
  }, [loadEducacion]);

  const tiposDisponibles = useMemo(() => {
    const set = new Set(registros.map((r) => r.tipo).filter(Boolean));
    return ['certificacion', 'educacion'].filter((t) => set.has(t));
  }, [registros]);

  const filtrados = useMemo(() => {
    if (tipoActivo === 'todos') return registros;
    return registros.filter((r) => r.tipo === tipoActivo);
  }, [registros, tipoActivo]);

  return (
    <MotionSection>
      <PageHeader
        eyebrow="Formación y credenciales"
        title="Educación y certificaciones"
        subtitle="Formación formal y certificaciones técnicas verificables."
      />

      {loading ? (
        <LoadingState label="Cargando educación y certificaciones..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadEducacion()} />
      ) : registros.length === 0 ? (
        <EmptyState
          title="Sin registros académicos"
          description="La educación y certificaciones aparecerán aquí cuando se publiquen."
        />
      ) : (
        <div className="space-y-8">
          {tiposDisponibles.length > 1 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTipoActivo('todos')}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  tipoActivo === 'todos'
                    ? 'bg-[#D33636] text-[#F3F0EA]'
                    : 'border border-[#2A2A2A] bg-[#171717] text-[#B5AFA4] hover:border-[#E6B766]/50 hover:text-[#F3F0EA]'
                }`}
              >
                Todos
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
                  {TIPO_EDUCACION_LABELS[tipo] || tipo}
                </button>
              ))}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            {filtrados.map((item) => {
              const fechas = formatRangoFechas(item.fecha_inicio, item.fecha_fin);
              const Icono = item.tipo === 'certificacion' ? Award : GraduationCap;

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-[#242424] bg-[#171717] p-6 transition hover:border-[#E6B766]/60"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6B766]/40 bg-[#1B1712] px-3 py-1 text-[11px] font-medium text-[#E6B766] uppercase">
                        <Icono className="h-3.5 w-3.5 text-[#D33636]" />
                        {TIPO_EDUCACION_LABELS[item.tipo] || item.tipo}
                      </span>

                      {item.logo_url && (
                        <img
                          src={item.logo_url}
                          alt={item.institucion}
                          loading="lazy"
                          className="h-9 w-9 rounded-md border border-[#2A2A2A] bg-[#131313] object-contain p-1"
                        />
                      )}
                    </div>

                    <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#F3F0EA]">
                      {item.titulo}
                    </h2>

                    <p className="mt-1.5 text-sm text-[#E6B766]">{item.institucion}</p>

                    {fechas && (
                      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#B5AFA4]">
                        <Calendar className="h-3.5 w-3.5 text-[#D33636]" />
                        {fechas}
                      </p>
                    )}
                  </div>

                  {item.credencial_url && (
                    <div className="mt-5 border-t border-[#222222] pt-4">
                      <a
                        href={item.credencial_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-medium text-[#E6B766] transition hover:underline"
                      >
                        <span>Verificar credencial</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </MotionSection>
  );
}
