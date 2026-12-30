import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderGit2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { getEducaciones, getExperiencias, getProyectos } from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { Logo } from '../../components/Logo.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import {
  RetroHeroBeat,
  RetroSlideSwap,
  Reveal,
  SPRING_RETRO,
  StaggerContainer,
  StaggerItem,
} from '../../components/ui/MotionPrimitives.jsx';
import { ProjectCard } from '../../components/ui/ProjectCard.jsx';
import { RetroWireframe3D } from '../../components/ui/RetroWireframe3D.jsx';
import {
  RetroCornerBrackets,
  RetroTicker,
  RetroWindowBar,
} from '../../components/ui/RetroPrimitives.jsx';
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

function getProjectImage(proyecto) {
  if (!proyecto) return null;
  return proyecto.og_image_url || proyecto.imagenes?.[0]?.url || null;
}

function padTwo(num) {
  return String(num).padStart(2, '0');
}

export default function HomePage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const { perfil, cvUrl, error: siteError, reload } = useSite();

  const [proyectos, setProyectos] = useState([]);
  const [educaciones, setEducaciones] = useState([]);
  const [experiencias, setExperiencias] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [direction, setDirection] = useState(1);
  const [loadingData, setLoadingData] = useState(true);
  const [errorProy, setErrorProy] = useState(null);

  const loadHomeData = useCallback(
    async (signal) => {
      setLoadingData(true);
      setErrorProy(null);

      try {
        const [proyRes, eduRes, expRes] = await Promise.allSettled([
          getProyectos({}, signal),
          getEducaciones(undefined, signal),
          getExperiencias(undefined, signal),
        ]);

        if (proyRes.status === 'fulfilled') {
          const rawList = Array.isArray(proyRes.value) ? proyRes.value : [];
          // Respetar el campo `orden` ascendente configurado en el panel admin
          const toOrder = (value) => {
            if (value === null || value === undefined || value === '') {
              return Number.MAX_SAFE_INTEGER;
            }
            const parsed = Number(value);
            return Number.isFinite(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
          };
          const sorted = [...rawList].sort((a, b) => toOrder(a.orden) - toOrder(b.orden));
          setProyectos(sorted);
        } else if (proyRes.reason?.name !== 'AbortError') {
          setErrorProy(proyRes.reason?.message || t('states.errorMessage'));
        }

        if (eduRes.status === 'fulfilled') {
          setEducaciones(Array.isArray(eduRes.value) ? eduRes.value : []);
        }

        if (expRes.status === 'fulfilled') {
          setExperiencias(Array.isArray(expRes.value) ? expRes.value : []);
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
    },
    [t]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadHomeData(controller.signal);
    return () => controller.abort();
  }, [loadHomeData]);

  const specimenItems = useMemo(() => proyectos.slice(0, 4), [proyectos]);

  const activeIndex = useMemo(() => {
    if (!specimenItems.length) return -1;
    const found = specimenItems.findIndex((p) => p.id === activeId);
    return found >= 0 ? found : 0;
  }, [specimenItems, activeId]);

  const activeProject = activeIndex >= 0 ? specimenItems[activeIndex] : null;

  const selectProjectByIndex = (nextIdx, explicitDir) => {
    if (!specimenItems.length) return;
    const total = specimenItems.length;
    const normalized = ((nextIdx % total) + total) % total;
    if (normalized === activeIndex) return;
    const dir = explicitDir ?? (normalized > activeIndex ? 1 : -1);
    setDirection(dir);
    setActiveId(specimenItems[normalized].id);
  };

  const tickerTechs = useMemo(() => {
    const seen = new Set();
    const list = [];
    proyectos.forEach((p) => {
      (p.tecnologias || []).forEach((tec) => {
        const key = String(tec.nombre || '').trim();
        if (key && !seen.has(key.toLowerCase())) {
          seen.add(key.toLowerCase());
          list.push(key);
        }
      });
    });
    return list;
  }, [proyectos]);

  const moreProjects = useMemo(() => {
    if (!activeProject) return [];
    return proyectos.filter((p) => p.id !== activeProject.id).slice(0, 2);
  }, [proyectos, activeProject]);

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

  const experienciaDestacada = useMemo(() => {
    if (!experiencias.length) return null;
    return (
      experiencias.find((e) => e.tipo === 'laboral') ||
      experiencias.find((e) => e.tipo === 'freelance') ||
      experiencias[0]
    );
  }, [experiencias]);

  const headline =
    lang === 'es' && perfil?.frase_diferenciadora
      ? perfil.frase_diferenciadora
      : t('hero.fallbackHeadline');

  const subtitle =
    lang === 'es' && perfil?.bio_corta
      ? perfil.bio_corta
      : t('hero.fallbackSubtitle');

  const activeImage = getProjectImage(activeProject);
  const activeDetailPath = activeProject
    ? getRoutePath(lang, 'projects', { slug: activeProject.slug })
    : getRoutePath(lang, 'projects');

  return (
    <div className="space-y-16 lg:space-y-24">
      {/* 1. APERTURA SPECIMEN RETRO — Titular condensado + CTAs + visor 3D real */}
      <section aria-labelledby="hero-heading" className="space-y-6">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <RetroHeroBeat delay={0} className="space-y-4 lg:col-span-8">
            <p className="inline-flex items-start gap-2 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[var(--accent-text)]">
              <span className="retro-led mt-[4px]" aria-hidden="true" />
              <span>
                {t('hero.eyebrow')}
                <span className="retro-cursor-blink ml-1.5" aria-hidden="true">
                  _
                </span>
              </span>
            </p>
            <h1
              id="hero-heading"
              className="ts-title max-w-[24ch] text-[clamp(2.1rem,4.3vw,3.95rem)] text-[var(--text-primary)]"
            >
              {renderHighlightedHeadline(headline)}
            </h1>
            <p className="max-w-[58ch] text-base leading-[1.6] text-[var(--text-secondary)] sm:text-[17px]">
              {subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <ButtonLink to={getRoutePath(lang, 'contact')} variant="specimen" size="lg">
                <span>{t('hero.ctaPrimary')}</span>
              </ButtonLink>
              <Link
                to={getRoutePath(lang, 'projects')}
                className="font-mono text-xs font-medium text-[var(--accent-text)] transition-colors hover:underline"
              >
                {t('hero.ctaSecondary')}
              </Link>
              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] hover:underline"
                >
                  <span>{t('nav.cv')}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </RetroHeroBeat>

          <RetroHeroBeat delay={0.09} y={8} className="hidden lg:col-span-4 lg:flex lg:justify-end">
            <RetroWireframe3D className="h-[250px] w-[250px] xl:h-[276px] xl:w-[276px]" />
          </RetroHeroBeat>
        </div>

        {/* Visor Specimen Monitor */}
        <RetroHeroBeat delay={0.13} className="relative z-10">
          {loadingData ? (
            <div
              className="overflow-hidden rounded-[2px] border-2 border-[var(--retro-border-ink)] bg-[var(--surface)] shadow-[6px_6px_0_var(--retro-shadow-color)]"
              aria-busy="true"
              aria-label={t('states.loading')}
            >
              <RetroWindowBar live code={t('retro.specimenCode')} />
              <div className="grid lg:h-[440px] lg:grid-cols-12">
                <div className="aspect-[16/10] animate-pulse bg-[var(--surface-subtle)] lg:col-span-8 lg:aspect-auto lg:h-full" />
                <div className="space-y-4 p-6 lg:col-span-4 lg:p-8">
                  <div className="h-7 w-4/5 animate-pulse rounded-[2px] bg-[var(--surface-subtle)]" />
                  <div className="h-4 w-full animate-pulse rounded-[2px] bg-[var(--surface-subtle)]" />
                  <div className="h-4 w-2/3 animate-pulse rounded-[2px] bg-[var(--surface-subtle)]" />
                </div>
              </div>
            </div>
          ) : errorProy ? (
            <ErrorState message={errorProy} onRetry={() => loadHomeData()} />
          ) : !activeProject ? (
            <EmptyState title={t('home.emptyTitle')} description={t('home.emptyDesc')} />
          ) : (
            <div className="overflow-hidden rounded-[2px] border-2 border-[var(--retro-border-ink)] bg-[var(--surface)] shadow-[6px_6px_0_var(--retro-shadow-color)]">
              <RetroWindowBar
                live
                code={t('retro.specimenCode')}
                right={
                  specimenItems.length > 1 ? (
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums text-[var(--text-primary)]">
                        {padTwo(activeIndex + 1)} / {padTwo(specimenItems.length)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => selectProjectByIndex(activeIndex - 1, -1)}
                          aria-label={t('retro.prevProject')}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] transition-[transform,border-color,background-color] duration-150 hover:border-[var(--retro-border-ink)] hover:bg-[var(--surface-elevated)] active:translate-y-[1px] motion-reduce:transition-none"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => selectProjectByIndex(activeIndex + 1, 1)}
                          aria-label={t('retro.nextProject')}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] transition-[transform,border-color,background-color] duration-150 hover:border-[var(--retro-border-ink)] hover:bg-[var(--surface-elevated)] active:translate-y-[1px] motion-reduce:transition-none"
                        >
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <span className="tabular-nums text-[var(--text-primary)]">01 / 01</span>
                  )
                }
              />

              <div className="grid lg:h-[440px] lg:grid-cols-12">
                <Link
                  to={activeDetailPath}
                  className="retro-screen group relative block aspect-[16/10] overflow-hidden border-b-2 border-[var(--border-strong)] bg-[var(--surface-subtle)] lg:col-span-8 lg:aspect-auto lg:h-full lg:border-r-2 lg:border-b-0"
                >
                  <RetroCornerBrackets />
                  <span key={`sweep-${activeProject.id}`} className="retro-scan-sweep" aria-hidden="true" />
                  <RetroSlideSwap
                    itemKey={activeProject.id}
                    direction={direction}
                    className="relative h-full w-full"
                  >
                    {activeImage ? (
                      <img
                        src={activeImage}
                        alt={activeProject.titulo}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        className="absolute inset-0 h-full w-full object-contain p-2 transition-transform duration-200 ease-[var(--ease-out)] group-hover:scale-[1.015]"
                      />
                    ) : (
                      <div className="cover-architectural absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-3 px-6 py-8">
                        <div className="rounded-[2px] border-2 border-[var(--retro-border-ink)] bg-[var(--surface)] p-4 text-[var(--text-primary)] shadow-[4px_4px_0_var(--retro-shadow-color)]">
                          <Logo variant="mark" size={48} title="" />
                        </div>
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          {activeProject.rol || activeProject.categoria || t('home.specimenNoMedia')}
                        </span>
                      </div>
                    )}
                  </RetroSlideSwap>
                </Link>

                <div className="flex min-h-[260px] flex-col justify-between gap-5 p-6 sm:p-8 lg:col-span-4 lg:h-full lg:min-h-0 lg:overflow-hidden">
                  <RetroSlideSwap itemKey={`info-${activeProject.id}`} direction={direction}>
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {activeProject.categoria && (
                          <Badge
                            variant={
                              activeProject.categoria === 'Freelance' ||
                              activeProject.categoria === 'Laboral'
                                ? 'gold'
                                : 'accent'
                            }
                          >
                            {t(`projectCategories.${activeProject.categoria}`, {
                              defaultValue: activeProject.categoria,
                            })}
                          </Badge>
                        )}
                        {activeProject.rol && (
                          <span className="font-mono text-[11px] font-medium text-[var(--text-muted)]">
                            {activeProject.rol}
                          </span>
                        )}
                      </div>

                      <Link to={activeDetailPath} className="group/title block">
                        <h2 className="line-clamp-2 font-display text-2xl leading-[1.12] text-[var(--text-primary)] transition-colors group-hover/title:text-[var(--accent-text)] sm:text-[1.9rem]">
                          {activeProject.titulo}
                        </h2>
                      </Link>

                      {activeProject.descripcion_corta && (
                        <p className="line-clamp-4 text-sm leading-[1.65] text-[var(--text-secondary)] sm:text-[15px]">
                          {activeProject.descripcion_corta}
                        </p>
                      )}

                      {activeProject.tecnologias?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {activeProject.tecnologias.slice(0, 5).map((tec) => (
                            <Badge key={tec.id} variant="neutral">
                              {tec.nombre}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </RetroSlideSwap>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--border)] pt-5">
                    <Link
                      to={activeDetailPath}
                      className="group/link inline-flex min-h-9 items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent-text)] transition-colors hover:underline"
                    >
                      <span>{t('hero.evidenceViewCase')}</span>
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </Link>

                    <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                      {activeProject.repo_url && (
                        <a
                          href={activeProject.repo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${activeProject.titulo} — GitHub`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--bg)] transition-[transform,box-shadow,border-color,color] duration-150 hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] hover:shadow-[2px_2px_0_var(--retro-shadow-color)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none"
                        >
                          <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                      {activeProject.demo_url && (
                        <a
                          href={activeProject.demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${activeProject.titulo} — Demo`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--bg)] transition-[transform,box-shadow,border-color,color] duration-150 hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] hover:shadow-[2px_2px_0_var(--retro-shadow-color)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none"
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Selector interactivo tipo teclas mecánicas con layoutId */}
              {specimenItems.length > 1 && (
                <div
                  role="group"
                  aria-label={t('home.specimenSwitcherLabel')}
                  className="grid divide-y divide-[var(--border)] border-t-2 border-[var(--border-strong)] bg-[var(--bg)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-[var(--border)]"
                >
                  {specimenItems.map((item, idx) => {
                    const isActive = item.id === activeProject.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectProjectByIndex(idx)}
                        aria-pressed={isActive}
                        className={`group relative flex min-h-14 flex-col items-start justify-center gap-0.5 px-5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
                          isActive
                            ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {isActive && (
                          <m.span
                            layoutId="specimen-active-bar"
                            transition={SPRING_RETRO}
                            className="absolute top-0 right-0 left-0 h-[3px] bg-[var(--accent)]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="flex w-full items-center gap-2">
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              isActive ? 'font-semibold text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {padTwo(idx + 1)}
                          </span>
                          <span
                            className="line-clamp-1 font-display text-sm font-semibold"
                            style={{ fontStretch: '86%' }}
                          >
                            {item.titulo}
                          </span>
                        </span>
                        <span className="pl-6 font-mono text-[11px] text-[var(--text-muted)]">
                          {item.categoria
                            ? t(`projectCategories.${item.categoria}`, { defaultValue: item.categoria })
                            : t('home.specimenNoMedia')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </RetroHeroBeat>

        {/* Ticker retro de tecnologías reales en producción */}
        {!loadingData && !errorProy && tickerTechs.length >= 3 && (
          <RetroTicker items={tickerTechs} ariaLabel={t('retro.stackTickerLabel')} />
        )}
      </section>

      {/* 2. MÁS PROYECTOS — Contraste de escala */}
      {!loadingData && !errorProy && moreProjects.length > 0 && (
        <Reveal>
          <section aria-labelledby="more-work-heading" className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--border-strong)] pb-5">
              <h2 id="more-work-heading" className="ts-title text-3xl text-[var(--text-primary)] sm:text-4xl">
                {t('home.specimenMoreWork')}
              </h2>
              <Link
                to={getRoutePath(lang, 'projects')}
                className="inline-flex min-h-8 items-center gap-1 font-mono text-xs font-medium text-[var(--accent-text)] hover:underline"
              >
                <span>{t('home.viewAll')}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <StaggerContainer className="grid gap-6 md:grid-cols-2" staggerDelay={0.07}>
              {moreProjects.map((proyecto) => (
                <StaggerItem key={proyecto.id} className="flex">
                  <ProjectCard proyecto={proyecto} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </section>
        </Reveal>
      )}

      {/* 3. ÍNDICE DIRECTO POR NOMBRE */}
      {!loadingData && !errorProy && proyectos.length > 0 && (
        <Reveal>
          <section aria-labelledby="project-index-heading" className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--border-strong)] pb-5">
              <h2 id="project-index-heading" className="ts-title text-3xl text-[var(--text-primary)] sm:text-4xl">
                {t('home.specimenIndexTitle')}
              </h2>
              <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                {proyectos.length}{' '}
                {proyectos.length === 1
                  ? t('projects.countSingular')
                  : t('projects.countPlural')}
              </span>
            </div>

            <div className="overflow-hidden rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] shadow-[4px_4px_0_var(--retro-shadow-color)]">
              <div className="hidden grid-cols-12 gap-4 border-b-2 border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)] md:grid">
                <span className="col-span-5">{t('retro.indexCode')} // {t('home.specimenColProject')}</span>
                <span className="col-span-2">{t('home.specimenColCategory')}</span>
                <span className="col-span-2">{t('home.specimenColRole')}</span>
                <span className="col-span-3">{t('home.specimenColStack')}</span>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {proyectos.map((item, idx) => (
                  <Link
                    key={item.id}
                    to={getRoutePath(lang, 'projects', { slug: item.slug })}
                    className="group relative grid gap-2 px-4 py-4 transition-colors hover:bg-[var(--surface-elevated)] hover:shadow-[inset_3px_0_0_var(--accent)] md:grid-cols-12 md:items-center md:gap-4"
                  >
                    <div className="flex items-center justify-between gap-2 md:col-span-5">
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] group-hover:text-[var(--accent-text)]">
                          {padTwo(idx + 1)}
                        </span>
                        <span
                          className="truncate font-display text-base font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)] sm:text-lg"
                          style={{ fontStretch: '86%' }}
                        >
                          {item.titulo}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-text)] motion-reduce:transition-none md:hidden"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="md:col-span-2">
                      {item.categoria && (
                        <Badge
                          variant={
                            item.categoria === 'Freelance' || item.categoria === 'Laboral'
                              ? 'gold'
                              : 'accent'
                          }
                        >
                          {t(`projectCategories.${item.categoria}`, { defaultValue: item.categoria })}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] md:col-span-2">
                      {item.rol || '—'}
                    </p>
                    <div className="flex items-center justify-between gap-2 md:col-span-3">
                      <p className="truncate font-mono text-xs text-[var(--text-muted)]">
                        {item.tecnologias?.length
                          ? item.tecnologias
                              .slice(0, 3)
                              .map((tec) => tec.nombre)
                              .join(', ')
                          : '—'}
                      </p>
                      <ArrowUpRight
                        className="hidden h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-text)] motion-reduce:transition-none md:block"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </Reveal>
      )}

      {/* 4. FORMACIÓN Y TRAYECTORIA VERIFICABLE */}
      <Reveal>
        <section aria-labelledby="role-evidence-heading" className="space-y-8">
          <div className="border-b-2 border-[var(--border-strong)] pb-5">
            <h2 id="role-evidence-heading" className="ts-title text-3xl text-[var(--text-primary)] sm:text-4xl">
              {t('home.specimenRoleTitle')}
            </h2>
          </div>

          <div className="grid gap-8 border-b-2 border-[var(--border)] pb-12 lg:grid-cols-12 lg:gap-0">
            {/* Credencial / Educación */}
            <div className="space-y-4 lg:col-span-6 lg:pr-10">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.03em] text-[var(--text-muted)]">
                  <Award className="h-4 w-4 text-[var(--ochre-text)]" aria-hidden="true" />
                  <span>{t('hero.evidenceCertLabel')}</span>
                </span>
                <Link
                  to={getRoutePath(lang, 'education')}
                  className="font-mono text-xs font-medium text-[var(--accent-text)] hover:underline"
                >
                  {t('home.specimenViewEducation')}
                </Link>
              </div>

              {siteError && !perfil ? (
                <div className="space-y-3">
                  <p className="text-sm text-[var(--text-secondary)]">{siteError}</p>
                  <Button variant="secondary" size="sm" onClick={reload}>
                    {t('states.retry')}
                  </Button>
                </div>
              ) : loadingData ? (
                <div className="space-y-2 py-2">
                  <div className="h-5 w-3/4 animate-pulse rounded-[2px] bg-[var(--surface-subtle)]" />
                  <div className="h-4 w-1/2 animate-pulse rounded-[2px] bg-[var(--surface-subtle)]" />
                </div>
              ) : credencialDestacada ? (
                <Card padding="md" className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg text-[var(--text-primary)]" style={{ fontStretch: '86%' }}>
                      {credencialDestacada.titulo}
                    </h3>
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
                  <p className="text-sm text-[var(--text-secondary)]">
                    {credencialDestacada.institucion}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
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
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--accent-text)] hover:underline"
                      >
                        <span>{t('hero.evidenceVerify')}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </Card>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">{t('hero.evidenceNoCert')}</p>
              )}
            </div>

            {/* Experiencia profesional */}
            <div className="space-y-4 border-t-2 border-[var(--border)] pt-8 lg:col-span-6 lg:border-t-0 lg:border-l-2 lg:pt-0 lg:pl-10">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.03em] text-[var(--text-muted)]">
                  <Briefcase className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>{t('hero.evidenceProjectLabel')}</span>
                </span>
                <Link
                  to={getRoutePath(lang, 'experience')}
                  className="font-mono text-xs font-medium text-[var(--accent-text)] hover:underline"
                >
                  {t('home.specimenViewExperience')}
                </Link>
              </div>

              {loadingData ? (
                <div className="space-y-2 py-2">
                  <div className="h-5 w-3/4 animate-pulse rounded-[2px] bg-[var(--surface-subtle)]" />
                  <div className="h-4 w-2/3 animate-pulse rounded-[2px] bg-[var(--surface-subtle)]" />
                </div>
              ) : experienciaDestacada ? (
                <Card padding="md" className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg text-[var(--text-primary)]" style={{ fontStretch: '86%' }}>
                      {experienciaDestacada.rol}
                    </h3>
                    {experienciaDestacada.tipo && (
                      <Badge
                        variant={
                          experienciaDestacada.tipo === 'freelance' ||
                          experienciaDestacada.tipo === 'laboral'
                            ? 'gold'
                            : 'accent'
                        }
                      >
                        {t(`expTypes.${experienciaDestacada.tipo}`, {
                          defaultValue: experienciaDestacada.tipo,
                        })}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {experienciaDestacada.empresa_o_proyecto}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                    {(experienciaDestacada.fecha_inicio || experienciaDestacada.fecha_fin) && (
                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        {formatRangoFechas(
                          experienciaDestacada.fecha_inicio,
                          experienciaDestacada.fecha_fin,
                          lang
                        )}
                      </span>
                    )}
                  </div>
                  {experienciaDestacada.tecnologias?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {experienciaDestacada.tecnologias.slice(0, 4).map((tec) => (
                        <Badge key={tec.id} variant="neutral">
                          {tec.nombre}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>
              ) : activeProject ? (
                <Card padding="md" className="space-y-3">
                  <Link
                    to={activeDetailPath}
                    className="font-display block text-lg text-[var(--text-primary)] hover:text-[var(--accent-text)]"
                    style={{ fontStretch: '86%' }}
                  >
                    {activeProject.titulo}
                  </Link>
                  {activeProject.rol && (
                    <p className="text-sm text-[var(--text-secondary)]">{activeProject.rol}</p>
                  )}
                  <Link
                    to={activeDetailPath}
                    className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--accent-text)] hover:underline"
                  >
                    <span>{t('hero.evidenceViewCase')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Card>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">{t('hero.evidenceNoProject')}</p>
              )}
            </div>
          </div>
        </section>
      </Reveal>

      {/* 5. BANDA DE CIERRE COMPROMETIDA (Enquiry) */}
      <Reveal>
        <section
          aria-label={t('contact.eyebrow')}
          className="overflow-hidden rounded-[2px] border-2 border-[var(--band-border)] bg-[var(--band-bg)] text-[var(--band-text)] shadow-[6px_6px_0_var(--retro-shadow-accent)]"
        >
          <RetroWindowBar inverted live code={t('retro.channelOpen')} />
          <div className="flex flex-col justify-between gap-8 p-8 sm:p-10 lg:flex-row lg:items-end lg:p-12">
            <div className="max-w-2xl">
              <h2 className="ts-title text-2xl leading-[1.12] text-[var(--band-text)] sm:text-4xl">
                {t('contact.subtitle')}
              </h2>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-4">
              <ButtonLink to={getRoutePath(lang, 'contact')} variant="specimenInverted" size="lg">
                <span>{t('hero.ctaPrimary')}</span>
              </ButtonLink>

              <Link
                to={getRoutePath(lang, 'skills')}
                className="inline-flex h-11 items-center justify-center rounded-[2px] border-2 border-[var(--band-border)] px-4 font-mono text-xs font-medium text-[var(--band-text)] transition-[transform,border-color] duration-150 hover:border-[var(--band-text)] active:translate-y-[1px] motion-reduce:transition-none"
              >
                {t('nav.skills')}
              </Link>

              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-1.5 px-2 font-mono text-xs font-medium text-[var(--band-muted)] transition-colors hover:text-[var(--band-text)]"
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
