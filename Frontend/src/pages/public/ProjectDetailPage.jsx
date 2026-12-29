import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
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
import { useTranslation } from 'react-i18next';
import { getProyectoBySlug } from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { Badge } from '../../components/ui/Badge.jsx';
import { ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { DURATION, EASE_EDITORIAL, RetroSlideSwap } from '../../components/ui/MotionPrimitives.jsx';
import { RetroCornerBrackets, RetroWindowBar } from '../../components/ui/RetroPrimitives.jsx';
import { ErrorState, LoadingState } from '../../components/ui/StateViews.jsx';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const lang = useCurrentLang();

  const [proyecto, setProyecto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [lightboxDir, setLightboxDir] = useState(1);

  const closeBtnRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const lightboxRef = useRef(null);

  const projectsListPath = getRoutePath(lang, 'projects');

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
          setError(err.message || t('states.errorMessage'));
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [slug, t]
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
      document.title = prevTitle || t('seo.home.title');
      if (metaDesc && prevDesc) {
        metaDesc.setAttribute('content', prevDesc);
      }
    };
  }, [proyecto, t]);

  const openLightbox = (idx) => {
    lastFocusedRef.current = document.activeElement;
    setLightboxIdx(idx);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIdx(null);
    requestAnimationFrame(() => {
      lastFocusedRef.current?.focus?.();
    });
  }, []);

  // Teclado y bloqueo de scroll para el lightbox
  useEffect(() => {
    if (lightboxIdx === null || !proyecto?.imagenes?.length) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const total = proyecto.imagenes.length;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') {
        setLightboxDir(1);
        setLightboxIdx((prev) => (prev + 1) % total);
      }
      if (e.key === 'ArrowLeft') {
        setLightboxDir(-1);
        setLightboxIdx((prev) => (prev - 1 + total) % total);
      }
      if (e.key === 'Tab' && lightboxRef.current) {
        const focusable = Array.from(
          lightboxRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIdx, proyecto, closeLightbox]);

  if (loading) {
    return <LoadingState label={t('states.loading')} />;
  }

  if (notFound) {
    return (
      <Card padding="lg" className="mx-auto max-w-xl text-center">
        <p className="font-mono text-xs text-[var(--accent-text)]">
          {t('notFound.code')}
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          {t('projects.notFoundTitle')}
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          {t('projects.notFoundDesc')}
        </p>
        <div className="mt-6">
          <ButtonLink to={projectsListPath} variant="secondary" size="md">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('projects.backToProjects')}</span>
          </ButtonLink>
        </div>
      </Card>
    );
  }

  if (error || !proyecto) {
    return <ErrorState message={error} onRetry={() => loadProyecto()} />;
  }

  const heroImage = proyecto.gif_demo_url || proyecto.og_image_url || proyecto.imagenes?.[0]?.url;
  const rangoFechas = formatRangoFechas(proyecto.fecha_inicio, proyecto.fecha_fin, lang);

  const secciones = [
    { key: 'descripcion', title: t('projects.sections.descripcion'), content: proyecto.descripcion },
    { key: 'problema', title: t('projects.sections.problema'), content: proyecto.problema },
    { key: 'solucion', title: t('projects.sections.solucion'), content: proyecto.solucion },
    { key: 'resultado', title: t('projects.sections.resultado'), content: proyecto.resultado },
    {
      key: 'retos_tecnicos',
      title: t('projects.sections.retos_tecnicos'),
      content: proyecto.retos_tecnicos,
    },
  ].filter((sec) => Boolean(sec.content));

  return (
    <>
      <div className="space-y-10">
        <div>
          <Link
            to={projectsListPath}
            className="inline-flex min-h-9 items-center gap-2 py-1 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('projects.backToProjects')}</span>
          </Link>
        </div>

        <header className="space-y-5 border-b border-[var(--border)] pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
            {proyecto.categoria && (
              <Badge
                variant={
                  proyecto.categoria === 'Freelance' || proyecto.categoria === 'Laboral'
                    ? 'gold'
                    : 'accent'
                }
              >
                {t(`projectCategories.${proyecto.categoria}`, {
                  defaultValue: proyecto.categoria,
                })}
              </Badge>
            )}
            {rangoFechas && (
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Calendar className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                {rangoFechas}
              </span>
            )}
            {proyecto.tiempo_desarrollo && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                {proyecto.tiempo_desarrollo}
              </span>
            )}
            {proyecto.tipo_equipo && (
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                {proyecto.tipo_equipo === 'solo' ? t('projects.solo') : t('projects.team')}
              </span>
            )}
          </div>

          <h1 className="ts-title text-[clamp(2rem,4vw,3.25rem)] text-[var(--text-primary)]">
            {proyecto.titulo}
          </h1>

          {proyecto.descripcion_corta && (
            <p className="max-w-[65ch] text-base leading-[1.65] text-[var(--text-secondary)] sm:text-lg">
              {proyecto.descripcion_corta}
            </p>
          )}

          {(proyecto.cliente || proyecto.rol) && (
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-xs text-[var(--text-secondary)]">
              {proyecto.cliente && (
                <div>
                  <span className="font-semibold text-[var(--text-muted)]">
                    {t('projects.clientLabel')}:{' '}
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">{proyecto.cliente}</span>
                </div>
              )}
              {proyecto.rol && (
                <div>
                  <span className="font-semibold text-[var(--text-muted)]">
                    {t('projects.roleLabel')}:{' '}
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">{proyecto.rol}</span>
                </div>
              )}
            </div>
          )}

          {(proyecto.repo_url || proyecto.demo_url) && (
            <div className="flex flex-wrap gap-3 pt-1">
              {proyecto.demo_url && (
                <ButtonLink href={proyecto.demo_url} external variant="specimen" size="md">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>{t('projects.viewDemo')}</span>
                </ButtonLink>
              )}
              {proyecto.repo_url && (
                <ButtonLink href={proyecto.repo_url} external variant="secondary" size="md">
                  <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t('projects.viewRepo')}</span>
                </ButtonLink>
              )}
            </div>
          )}
        </header>

        {heroImage && (
          <div className="overflow-hidden rounded-[2px] border-2 border-[var(--retro-border-ink)] bg-[var(--surface)] shadow-[6px_6px_0_var(--retro-shadow-color)]">
            <RetroWindowBar code={`${t('retro.caseFile')} // ${proyecto.slug}`} />
            <div className="retro-screen relative bg-[var(--surface-subtle)] p-2 sm:p-3">
              <RetroCornerBrackets />
              <img
                src={heroImage}
                alt={proyecto.titulo}
                fetchPriority="high"
                decoding="async"
                className="max-h-[520px] w-full rounded-[2px] border border-[var(--border)] bg-[var(--surface-elevated)] object-contain"
              />
            </div>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Narrativa técnica */}
          {secciones.length > 0 && (
            <div className="space-y-8 lg:col-span-8">
              {secciones.map((sec) => (
                <section key={sec.key} className="border-b border-[var(--border)] pb-8 last:border-b-0 last:pb-0">
                  <h2 className="font-display mb-3 text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                    {sec.title}
                  </h2>
                  <p className="max-w-[65ch] whitespace-pre-line text-base leading-[1.7] text-[var(--text-secondary)]">
                    {sec.content}
                  </p>
                </section>
              ))}
            </div>
          )}

          {/* Stack lateral */}
          {proyecto.tecnologias?.length > 0 && (
            <aside className={secciones.length > 0 ? 'lg:col-span-4' : 'lg:col-span-12'}>
              <Card padding="md" className="lg:sticky lg:top-24">
                <h2 className="mb-4 font-sans text-xs font-semibold text-[var(--text-muted)]" style={{ fontStretch: '100%' }}>
                  {t('projects.stackHeading')}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {proyecto.tecnologias.map((tec) => (
                    <span
                      key={tec.id}
                      className="inline-flex items-center gap-2 rounded-[2px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                    >
                      {tec.icono_url && (
                        <img
                          src={tec.icono_url}
                          alt=""
                          width={16}
                          height={16}
                          loading="lazy"
                          decoding="async"
                          className="h-4 w-4 rounded-xs object-contain"
                        />
                      )}
                      <span>{tec.nombre}</span>
                    </span>
                  ))}
                </div>
              </Card>
            </aside>
          )}
        </div>

        {/* Galería de evidencias */}
        {proyecto.imagenes?.length > 0 && (
          <section className="space-y-5 border-t border-[var(--border)] pt-10">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-2xl">
              {t('projects.galleryHeading')}
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {proyecto.imagenes.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => openLightbox(idx)}
                  className="group overflow-hidden rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] text-left shadow-[4px_4px_0_var(--retro-shadow-color)] transition-[transform,box-shadow,border-color] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--retro-border-ink)] hover:shadow-[5px_5px_0_var(--retro-shadow-accent)] motion-reduce:transition-none motion-reduce:hover:translate-0"
                >
                  <div className="retro-screen relative aspect-video w-full overflow-hidden bg-[var(--surface-subtle)]">
                    <RetroCornerBrackets />
                    <img
                      src={img.url}
                      alt={img.caption || `${proyecto.titulo} ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </div>
                  {img.caption && (
                    <p className="border-t border-[var(--border)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {img.caption}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox accesible */}
      <AnimatePresence>
        {lightboxIdx !== null && proyecto.imagenes?.[lightboxIdx] && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.fast, ease: EASE_EDITORIAL }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111513]/92 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t('projects.imageViewer')}
            onClick={closeLightbox}
          >
            <div
              ref={lightboxRef}
              className="relative max-h-[90vh] max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeLightbox}
                aria-label={t('projects.closeImage')}
                className="absolute -top-12 right-0 inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#435049] bg-[#111513] text-[#EEF2EE] transition-colors hover:border-[#EEF2EE]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <RetroSlideSwap itemKey={lightboxIdx} direction={lightboxDir}>
                <img
                  src={proyecto.imagenes[lightboxIdx].url}
                  alt={proyecto.imagenes[lightboxIdx].caption || proyecto.titulo}
                  className="max-h-[80vh] w-auto rounded-[2px] border-2 border-[#435049] object-contain shadow-[6px_6px_0_rgba(0,0,0,0.45)]"
                />
              </RetroSlideSwap>

              {proyecto.imagenes[lightboxIdx].caption && (
                <p className="mt-3 text-center text-sm text-[#EEF2EE]">
                  {proyecto.imagenes[lightboxIdx].caption}
                </p>
              )}

              {proyecto.imagenes.length > 1 && (
                <div className="mt-3 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    aria-label={t('projects.prevImage')}
                    onClick={() => {
                      setLightboxDir(-1);
                      setLightboxIdx(
                        (lightboxIdx - 1 + proyecto.imagenes.length) % proyecto.imagenes.length
                      );
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#435049] bg-[#111513] text-[#EEF2EE] transition-colors hover:border-[#EEF2EE]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-xs text-[#BAC4BE] tabular-nums">
                    {lightboxIdx + 1} / {proyecto.imagenes.length}
                  </span>
                  <button
                    type="button"
                    aria-label={t('projects.nextImage')}
                    onClick={() => {
                      setLightboxDir(1);
                      setLightboxIdx((lightboxIdx + 1) % proyecto.imagenes.length);
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#435049] bg-[#111513] text-[#EEF2EE] transition-colors hover:border-[#EEF2EE]"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
