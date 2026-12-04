import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FolderGit2,
  Users,
  X,
} from 'lucide-react';
import { getProyectoBySlug } from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { MotionSection } from '../../components/ui/MotionSection.jsx';
import { ErrorState, LoadingState } from '../../components/ui/StateViews.jsx';

const DEFAULT_TITLE = 'Dering Salazar | Analista de Vulnerabilidades';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const [proyecto, setProyecto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const loadProyecto = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const data = await getProyectoBySlug(slug, signal);
        setProyecto(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (err.status === 404 || err.status === 400) {
          setNotFound(true);
        } else {
          setError(err.message || 'No se pudo cargar el proyecto');
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [slug]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadProyecto(controller.signal);
    return () => controller.abort();
  }, [loadProyecto]);

  // Meta título y descripción dinámicos
  useEffect(() => {
    if (!proyecto) return undefined;
    const prevTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';

    document.title = proyecto.meta_title || `${proyecto.titulo} | Dering Salazar`;
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        proyecto.meta_description || proyecto.descripcion_corta || prevDesc
      );
    }

    return () => {
      document.title = prevTitle || DEFAULT_TITLE;
      if (metaDesc && prevDesc) {
        metaDesc.setAttribute('content', prevDesc);
      }
    };
  }, [proyecto]);

  // Teclado para el lightbox
  useEffect(() => {
    if (lightboxIdx === null || !proyecto?.imagenes?.length) return undefined;
    const total = proyecto.imagenes.length;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((prev) => (prev + 1) % total);
      if (e.key === 'ArrowLeft') setLightboxIdx((prev) => (prev - 1 + total) % total);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, proyecto]);

  if (loading) {
    return <LoadingState label="Cargando detalle del proyecto..." />;
  }

  if (notFound) {
    return (
      <MotionSection>
        <div className="rounded-2xl border border-[#242424] bg-[#171717] p-10 text-center">
          <p className="text-xs tracking-[0.2em] text-[#D33636] uppercase">404</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#E6B766]">
            Proyecto no encontrado
          </h1>
          <p className="mt-3 text-sm text-[#B5AFA4]">
            El proyecto solicitado no existe o aún no ha sido publicado.
          </p>
          <Link
            to="/proyectos"
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#E6B766]/60 px-4 py-2 text-sm text-[#E6B766] hover:bg-[#E6B766]/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a proyectos
          </Link>
        </div>
      </MotionSection>
    );
  }

  if (error || !proyecto) {
    return <ErrorState message={error} onRetry={() => loadProyecto()} />;
  }

  const heroImage = proyecto.gif_demo_url || proyecto.og_image_url || proyecto.imagenes?.[0]?.url;
  const rangoFechas = formatRangoFechas(proyecto.fecha_inicio, proyecto.fecha_fin);

  const secciones = [
    { key: 'descripcion', title: 'Descripción general', content: proyecto.descripcion },
    { key: 'problema', title: 'Problema y superficie de ataque', content: proyecto.problema },
    { key: 'solucion', title: 'Metodología y solución', content: proyecto.solucion },
    { key: 'resultado', title: 'Resultados e impacto', content: proyecto.resultado },
    { key: 'retos_tecnicos', title: 'Retos técnicos', content: proyecto.retos_tecnicos },
  ].filter((sec) => Boolean(sec.content));

  return (
    <MotionSection>
      <div className="space-y-8">
        <div>
          <Link
            to="/proyectos"
            className="inline-flex items-center gap-2 text-sm text-[#B5AFA4] transition hover:text-[#E6B766]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver a proyectos</span>
          </Link>
        </div>

        <header className="space-y-4 border-b border-[#242424] pb-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-[#E6B766]/40 bg-[#1B1712] px-3 py-1 text-xs font-medium tracking-wider text-[#E6B766] uppercase">
              {proyecto.categoria}
            </span>
            {rangoFechas && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#B5AFA4]">
                <Calendar className="h-3.5 w-3.5 text-[#D33636]" />
                {rangoFechas}
              </span>
            )}
            {proyecto.tiempo_desarrollo && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#B5AFA4]">
                <Clock className="h-3.5 w-3.5 text-[#E6B766]" />
                {proyecto.tiempo_desarrollo}
              </span>
            )}
            {proyecto.tipo_equipo && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#B5AFA4]">
                <Users className="h-3.5 w-3.5 text-[#E6B766]" />
                {proyecto.tipo_equipo === 'solo' ? 'Individual' : 'En equipo'}
              </span>
            )}
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[#F3F0EA] sm:text-4xl">
            {proyecto.titulo}
          </h1>

          <p className="max-w-3xl text-base leading-relaxed text-[#B5AFA4]">
            {proyecto.descripcion_corta}
          </p>

          {(proyecto.repo_url || proyecto.demo_url) && (
            <div className="flex flex-wrap gap-3 pt-2">
              {proyecto.repo_url && (
                <a
                  href={proyecto.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E6B766]/60 bg-[#181818] px-4 py-2 text-sm font-medium text-[#E6B766] transition hover:bg-[#E6B766]/10"
                >
                  <FolderGit2 className="h-4 w-4" />
                  <span>Ver repositorio</span>
                </a>
              )}
              {proyecto.demo_url && (
                <a
                  href={proyecto.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D33636] px-4 py-2 text-sm font-medium text-[#F3F0EA] transition hover:bg-[#b82b2b]"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Ver demo en vivo</span>
                </a>
              )}
            </div>
          )}
        </header>

        {heroImage && (
          <div className="overflow-hidden rounded-2xl border border-[#242424] bg-[#181818]">
            <img
              src={heroImage}
              alt={proyecto.titulo}
              className="max-h-[480px] w-full object-cover"
            />
          </div>
        )}

        {proyecto.tecnologias?.length > 0 && (
          <section className="rounded-xl border border-[#242424] bg-[#171717] p-5">
            <h2 className="mb-3 text-xs font-semibold tracking-[0.18em] text-[#E6B766] uppercase">
              Stack y herramientas utilizadas
            </h2>
            <div className="flex flex-wrap gap-2">
              {proyecto.tecnologias.map((tec) => (
                <span
                  key={tec.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#2A2A2A] bg-[#131313] px-3 py-1.5 text-xs text-[#F3F0EA]"
                >
                  {tec.icono_url && (
                    <img
                      src={tec.icono_url}
                      alt=""
                      loading="lazy"
                      className="h-4 w-4 rounded-xs object-contain"
                    />
                  )}
                  <span>{tec.nombre}</span>
                </span>
              ))}
            </div>
          </section>
        )}

        {secciones.length > 0 && (
          <div className="space-y-6">
            {secciones.map((sec) => (
              <section
                key={sec.key}
                className="rounded-xl border border-[#242424] bg-[#171717] p-6"
              >
                <h2 className="mb-3 flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[#E6B766]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D33636]" aria-hidden="true" />
                  <span>{sec.title}</span>
                </h2>
                <p className="whitespace-pre-line text-base leading-relaxed text-[#E2DDD4]">
                  {sec.content}
                </p>
              </section>
            ))}
          </div>
        )}

        {proyecto.imagenes?.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#E6B766]">
              Galería de evidencias
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {proyecto.imagenes.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group overflow-hidden rounded-xl border border-[#242424] bg-[#171717] text-left transition hover:border-[#E6B766]/60"
                >
                  <div className="aspect-video w-full overflow-hidden bg-[#131313]">
                    <img
                      src={img.url}
                      alt={img.caption || `${proyecto.titulo} imagen ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  {img.caption && (
                    <p className="px-4 py-3 text-xs text-[#B5AFA4]">{img.caption}</p>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox modal */}
      {lightboxIdx !== null && proyecto.imagenes?.[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Visor de imagen"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Cerrar imagen"
              className="absolute -top-11 right-0 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2A2A2A] bg-[#191919] text-[#F3F0EA] hover:border-[#E6B766]"
            >
              <X className="h-4 w-4" />
            </button>

            <img
              src={proyecto.imagenes[lightboxIdx].url}
              alt={proyecto.imagenes[lightboxIdx].caption || proyecto.titulo}
              className="max-h-[80vh] w-auto rounded-xl border border-[#2A2A2A] object-contain"
            />

            {proyecto.imagenes[lightboxIdx].caption && (
              <p className="mt-3 text-center text-sm text-[#CFC9BE]">
                {proyecto.imagenes[lightboxIdx].caption}
              </p>
            )}

            {proyecto.imagenes.length > 1 && (
              <div className="mt-3 flex items-center justify-center gap-4">
                <button
                  type="button"
                  aria-label="Imagen anterior"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + proyecto.imagenes.length) % proyecto.imagenes.length
                    )
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2A2A2A] bg-[#191919] text-[#F3F0EA] hover:border-[#E6B766]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs text-[#B5AFA4]">
                  {lightboxIdx + 1} / {proyecto.imagenes.length}
                </span>
                <button
                  type="button"
                  aria-label="Imagen siguiente"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % proyecto.imagenes.length)
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2A2A2A] bg-[#191919] text-[#F3F0EA] hover:border-[#E6B766]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </MotionSection>
  );
}
