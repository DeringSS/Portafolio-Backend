import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Award, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { getEducaciones, getProyectos } from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Reveal } from '../../components/ui/MotionPrimitives.jsx';
import { ProjectCard } from '../../components/ui/ProjectCard.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { EmptyState, ErrorState } from '../../components/ui/StateViews.jsx';

function renderHighlightedHeadline(text) {
  const match = /^([\s\S]*?)(\b3D\.?)$/i.exec(String(text || '').trim());
  if (!match) return text;
  return (
    <>
      {match[1]}
      <span className="text-[var(--accent)]">{match[2]}</span>
    </>
  );
}

export default function HomePage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const { perfil, cvUrl, error: siteError, reload } = useSite();

  const [proyectos, setProyectos] = useState([]);
  const [educaciones, setEducaciones] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [errorProy, setErrorProy] = useState(null);

  const loadHomeData = useCallback(async (signal) => {
    setLoadingData(true);
    setErrorProy(null);

    try {
      const [proyRes, eduRes] = await Promise.allSettled([
        getProyectos({ destacado: true }, signal),
        getEducaciones(undefined, signal),
      ]);

      if (proyRes.status === 'fulfilled') {
        let lista = proyRes.value;
        if (!Array.isArray(lista) || lista.length === 0) {
          lista = await getProyectos({}, signal);
        }
        setProyectos(Array.isArray(lista) ? lista.slice(0, 3) : []);
      } else if (proyRes.reason?.name !== 'AbortError') {
        setErrorProy(proyRes.reason?.message || t('states.errorMessage'));
      }

      if (eduRes.status === 'fulfilled') {
        setEducaciones(Array.isArray(eduRes.value) ? eduRes.value : []);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setErrorProy(err.message || t('states.errorMessage'));
      }
    } finally {
      if (!signal?.aborted) {
        setLoadingData(false);
      }
    }
  }, [t]);

  useEffect(() => {
    const controller = new AbortController();
    loadHomeData(controller.signal);
    return () => controller.abort();
  }, [loadHomeData]);

  const credencialDestacada = useMemo(() => {
    if (!educaciones.length) return null;
    return (
      educaciones.find((e) => e.tipo === 'certificacion') ||
      educaciones.find(
        (e) =>
          e.estado === 'obtenido' &&
          /t[eé]cnico|diplomado|bachillerato|licenciatura|ingenier/i.test(e.titulo || '')
      ) ||
      educaciones.find((e) => e.estado === 'obtenido') ||
      educaciones[0]
    );
  }, [educaciones]);

  const casoDestacado = useMemo(() => {
    if (!proyectos.length) return null;
    return (
      proyectos.find((p) => p.categoria === 'Laboral') ||
      proyectos.find((p) => p.categoria === 'Freelance') ||
      proyectos[0]
    );
  }, [proyectos]);

  // Priorizar como protagonista el caso destacado o el primero con imagen real
  const { leadProject, restProjects } = useMemo(() => {
    if (!proyectos.length) return { leadProject: null, restProjects: [] };
    const lead =
      (casoDestacado && (casoDestacado.og_image_url || casoDestacado.imagenes?.length)
        ? casoDestacado
        : proyectos.find((p) => p.og_image_url || p.imagenes?.length)) || proyectos[0];
    return {
      leadProject: lead,
      restProjects: proyectos.filter((p) => p.id !== lead.id),
    };
  }, [proyectos, casoDestacado]);

  const locationLabel = perfil?.ubicacion || 'Costa Rica';
  const eyebrowText =
    lang === 'es' && perfil?.rol_titulo
      ? `${locationLabel} · ${perfil.rol_titulo}`
      : t('hero.eyebrow');

  const headline =
    lang === 'es' && perfil?.frase_diferenciadora
      ? perfil.frase_diferenciadora
      : t('hero.fallbackHeadline');

  const subtitle =
    lang === 'es' && perfil?.bio_corta
      ? perfil.bio_corta
      : t('hero.fallbackSubtitle');

  const featuredEyebrow = t('home.featuredEyebrow').replace(/^\d+\s*\/\s*/, '');

  return (
    <div className="space-y-16 lg:space-y-24">
      {/* HERO EDITORIAL */}
      <section aria-labelledby="hero-heading" className="border-b border-[var(--border)] pb-14 lg:pb-16">
        <p className="mb-5 text-xs font-medium tracking-[0.06em] text-[var(--text-muted)] uppercase">
          {eyebrowText}
        </p>

        <h1
          id="hero-heading"
          className="font-display max-w-[18ch] text-[clamp(2.5rem,5.6vw,4.5rem)] leading-[1.03] font-semibold tracking-[-0.035em] text-[var(--text-primary)]"
        >
          {renderHighlightedHeadline(headline)}
        </h1>

        <div className="mt-10 grid gap-10 border-t border-[var(--border)] pt-8 lg:grid-cols-12 lg:gap-0">
          {/* Columna izquierda: Resumen + acciones */}
          <div className="flex flex-col justify-between gap-7 lg:col-span-6 lg:pr-10">
            <p className="max-w-[54ch] text-base leading-[1.68] text-[var(--text-secondary)] sm:text-lg">
              {subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink to={getRoutePath(lang, 'contact')} variant="primary" size="lg" className="group">
                <span>{t('hero.ctaPrimary')}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </ButtonLink>

              <ButtonLink to={getRoutePath(lang, 'projects')} variant="secondary" size="lg">
                <span>{t('hero.ctaSecondary')}</span>
              </ButtonLink>

              {cvUrl && (
                <ButtonLink href={cvUrl} external variant="ghost" size="lg">
                  <span>{t('nav.cv')}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              )}
            </div>
          </div>

          {/* Columna derecha: Ficha editorial con filas limpias */}
          <aside
            aria-label={t('hero.evidenceHeader')}
            className="divide-y divide-[var(--border)] border-t border-[var(--border)] pt-6 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"
          >
            {/* Fila 1: Credencial o formación */}
            <div className="pb-5">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.06em] text-[var(--text-muted)] uppercase">
                <Award className="h-3.5 w-3.5 text-[var(--ochre-text)]" aria-hidden="true" />
                <span>{t('hero.evidenceCertLabel')}</span>
              </div>

              <div className="min-h-[4.25rem]">
                {siteError && !perfil ? (
                  <div className="space-y-3 py-1">
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {siteError}
                    </p>
                    <Button variant="secondary" size="sm" onClick={reload}>
                      {t('states.retry')}
                    </Button>
                  </div>
                ) : loadingData ? (
                  <div className="space-y-2 py-1">
                    <div className="h-4 w-3/4 animate-pulse rounded-[3px] bg-[var(--surface-subtle)]" />
                    <div className="h-3 w-1/2 animate-pulse rounded-[3px] bg-[var(--surface-subtle)]" />
                  </div>
                ) : credencialDestacada ? (
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display text-[15px] font-semibold text-[var(--text-primary)]">
                        {credencialDestacada.titulo}
                      </p>
                      {credencialDestacada.estado && (
                        <Badge
                          variant={
                            credencialDestacada.estado === 'obtenido'
                              ? 'gold'
                              : credencialDestacada.estado === 'en_curso'
                              ? 'accent'
                              : 'outline'
                          }
                        >
                          {t(`eduStates.${credencialDestacada.estado}`, {
                            defaultValue: credencialDestacada.estado,
                          })}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      {credencialDestacada.institucion}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                      {(credencialDestacada.fecha_inicio || credencialDestacada.fecha_fin) && (
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          {formatRangoFechas(
                            credencialDestacada.fecha_inicio,
                            credencialDestacada.fecha_fin,
                            lang
                          )}
                        </span>
                      )}
                      {credencialDestacada.credencial_url && (
                        <a
                          href={credencialDestacada.credencial_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-8 items-center gap-1 py-1 text-xs font-medium text-[var(--accent-text)] hover:underline"
                        >
                          <span>{t('hero.evidenceVerify')}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-muted)]">{t('hero.evidenceNoCert')}</p>
                )}
              </div>
            </div>

            {/* Fila 2: Caso destacado */}
            <div className="pt-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-[0.06em] text-[var(--text-muted)] uppercase">
                  {t('hero.evidenceProjectLabel')}
                </span>
                {casoDestacado?.categoria && (
                  <Badge
                    variant={
                      casoDestacado.categoria === 'Freelance' ||
                      casoDestacado.categoria === 'Laboral'
                        ? 'gold'
                        : 'accent'
                    }
                  >
                    {t(`projectCategories.${casoDestacado.categoria}`, {
                      defaultValue: casoDestacado.categoria,
                    })}
                  </Badge>
                )}
              </div>

              <div className="min-h-[4.5rem]">
                {loadingData ? (
                  <div className="space-y-2 py-1">
                    <div className="h-4 w-4/5 animate-pulse rounded-[3px] bg-[var(--surface-subtle)]" />
                    <div className="h-3 w-2/3 animate-pulse rounded-[3px] bg-[var(--surface-subtle)]" />
                  </div>
                ) : casoDestacado ? (
                  <div>
                    <Link
                      to={getRoutePath(lang, 'projects', { slug: casoDestacado.slug })}
                      className="font-display text-[15px] font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
                    >
                      {casoDestacado.titulo}
                    </Link>

                    {casoDestacado.rol && (
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        {casoDestacado.rol}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                      {casoDestacado.tecnologias?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {casoDestacado.tecnologias.slice(0, 3).map((tec) => (
                            <Badge key={tec.id} variant="neutral">
                              {tec.nombre}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <Link
                        to={getRoutePath(lang, 'projects', { slug: casoDestacado.slug })}
                        className="inline-flex min-h-8 items-center gap-1 py-1 text-xs font-semibold text-[var(--accent-text)] hover:underline"
                      >
                        <span>{t('hero.evidenceViewCase')}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-muted)]">{t('hero.evidenceNoProject')}</p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* PROYECTOS DESTACADOS — ESCAPARATE ASIMÉTRICO */}
      <Reveal>
        <section aria-labelledby="proyectos-destacados-heading">
          <SectionHeading
            eyebrow={featuredEyebrow}
            title={t('home.featuredTitle')}
            action={
              <Link
                to={getRoutePath(lang, 'projects')}
                className="inline-flex min-h-8 items-center gap-1.5 py-1 text-sm font-medium text-[var(--accent-text)] transition-colors hover:underline"
              >
                <span>{t('home.viewAll')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          {loadingData ? (
            <div className="space-y-6" aria-busy="true" aria-label={t('states.loading')}>
              <Card padding="none" className="grid overflow-hidden lg:grid-cols-12">
                <div className="aspect-video animate-pulse bg-[var(--surface-subtle)] lg:col-span-7 lg:min-h-[300px]" />
                <div className="space-y-3 p-8 lg:col-span-5">
                  <div className="h-6 w-3/4 animate-pulse rounded-[3px] bg-[var(--surface-subtle)]" />
                  <div className="h-4 w-full animate-pulse rounded-[3px] bg-[var(--surface-subtle)]" />
                  <div className="h-4 w-5/6 animate-pulse rounded-[3px] bg-[var(--surface-subtle)]" />
                </div>
              </Card>
            </div>
          ) : errorProy ? (
            <ErrorState message={errorProy} onRetry={() => loadHomeData()} />
          ) : !leadProject ? (
            <EmptyState title={t('home.emptyTitle')} description={t('home.emptyDesc')} />
          ) : (
            <div className="space-y-6">
              <ProjectCard proyecto={leadProject} featured />
              {restProjects.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2">
                  {restProjects.map((proyecto) => (
                    <ProjectCard key={proyecto.id} proyecto={proyecto} />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </Reveal>

      {/* BANDA DE CIERRE COMPROMETIDA */}
      <Reveal>
        <section
          aria-label={t('contact.eyebrow')}
          className="rounded-[4px] border border-[var(--band-border)] bg-[var(--band-bg)] p-8 text-[var(--band-text)] sm:p-10 lg:p-12"
        >
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-[0.06em] text-[#e6b66c] uppercase">
                {t('contact.eyebrow')}
              </p>
              <h2 className="font-display text-2xl leading-[1.2] font-semibold tracking-[-0.025em] text-[var(--band-text)] sm:text-3xl">
                {t('contact.subtitle')}
              </h2>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                to={getRoutePath(lang, 'contact')}
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-[4px] bg-[var(--band-text)] px-5 text-sm font-semibold text-[var(--band-bg)] transition-[transform,opacity] duration-150 ease-[var(--ease-out)] active:scale-[0.97] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6b66c]"
              >
                <span>{t('hero.ctaPrimary')}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to={getRoutePath(lang, 'skills')}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[4px] border border-[#525866] bg-transparent px-5 text-sm font-medium text-[var(--band-text)] transition-[transform,border-color,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] hover:border-[var(--band-text)] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6b66c]"
              >
                <span>{t('nav.skills')}</span>
              </Link>
              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[4px] px-3 text-sm font-medium text-[var(--band-muted)] transition-colors hover:text-[var(--band-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6b66c]"
                >
                  <span>{t('nav.cv')}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
