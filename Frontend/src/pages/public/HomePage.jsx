import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Award, Briefcase, ExternalLink, FolderGit2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { getEducaciones, getExperiencias, getProyectos } from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { Logo } from '../../components/Logo.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Reveal } from '../../components/ui/MotionPrimitives.jsx';
import { ProjectCard } from '../../components/ui/ProjectCard.jsx';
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

export default function HomePage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const { perfil, cvUrl, error: siteError, reload } = useSite();

  const [proyectos, setProyectos] = useState([]);
  const [educaciones, setEducaciones] = useState([]);
  const [experiencias, setExperiencias] = useState([]);
  const [activeId, setActiveId] = useState(null);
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
          // Priorizar destacados primero y luego proyectos con imagen real
          const sorted = [...rawList].sort((a, b) => {
            const destDiff = Number(Boolean(b.destacado)) - Number(Boolean(a.destacado));
            if (destDiff !== 0) return destDiff;
            const imgDiff = Number(Boolean(getProjectImage(b))) - Number(Boolean(getProjectImage(a)));
            return imgDiff;
          });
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

  const activeProject = useMemo(() => {
    if (!specimenItems.length) return null;
    return specimenItems.find((p) => p.id === activeId) || specimenItems[0];
  }, [specimenItems, activeId]);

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
      {/* 1. APERTURA SPECIMEN — Titular condensado + .ts-button + visor interactivo */}
      <section aria-labelledby="hero-heading" className="space-y-7 border-b border-[var(--border)] pb-12 lg:pb-16">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-9">
            <h1
              id="hero-heading"
              className="ts-title max-w-[26ch] text-[clamp(2.1rem,4.45vw,4.1rem)] text-[var(--text-primary)]"
            >
              {renderHighlightedHeadline(headline)}
            </h1>
            <p className="max-w-[58ch] text-base leading-[1.6] text-[var(--text-secondary)] sm:text-[17px]">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:col-span-3 lg:flex-col lg:items-end lg:justify-end">
            <ButtonLink to={getRoutePath(lang, 'contact')} variant="specimen" size="lg">
              <span>{t('hero.ctaPrimary')}</span>
            </ButtonLink>
            <div className="flex items-center gap-4 text-sm">
              <Link
                to={getRoutePath(lang, 'projects')}
                className="font-medium text-[var(--accent-text)] transition-colors hover:underline"
              >
                {t('hero.ctaSecondary')}
              </Link>
              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] hover:underline"
                >
                  <span>{t('nav.cv')}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Visor Specimen protagonista */}
        {loadingData ? (
          <div
            className="grid overflow-hidden rounded-[2px] border border-[var(--border)] bg-[var(--surface)] lg:grid-cols-12"
            aria-busy="true"
            aria-label={t('states.loading')}
          >
            <div className="aspect-[16/10] animate-pulse bg-[var(--surface-subtle)] lg:col-span-8 lg:min-h-[380px]" />
            <div className="space-y-4 p-6 lg:col-span-4 lg:p-8">
              <div className="h-7 w-4/5 animate-pulse rounded-[2px] bg-[var(--surface-subtle)]" />
              <div className="h-4 w-full animate-pulse rounded-[2px] bg-[var(--surface-subtle)]" />
              <div className="h-4 w-2/3 animate-pulse rounded-[2px] bg-[var(--surface-subtle)]" />
            </div>
          </div>
        ) : errorProy ? (
          <ErrorState message={errorProy} onRetry={() => loadHomeData()} />
        ) : !activeProject ? (
          <EmptyState title={t('home.emptyTitle')} description={t('home.emptyDesc')} />
        ) : (
          <div className="overflow-hidden rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)]">
            <div className="grid lg:grid-cols-12">
              <Link
                to={activeDetailPath}
                className="group relative block aspect-[16/10] overflow-hidden border-b border-[var(--border)] bg-[var(--surface-subtle)] lg:col-span-8 lg:aspect-auto lg:min-h-[400px] lg:border-r lg:border-b-0"
              >
                {activeImage ? (
                  <img
                    key={activeProject.id}
                    src={activeImage}
                    alt={activeProject.titulo}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="h-full w-full object-contain transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.012]"
                  />
                ) : (
                  <div className="cover-architectural flex h-full w-full flex-col items-center justify-center gap-3 px-6 py-12">
                    <div className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] p-4 text-[var(--text-primary)]">
                      <Logo variant="mark" size={48} title="" />
                    </div>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {activeProject.rol || activeProject.categoria || t('home.specimenNoMedia')}
                    </span>
                  </div>
                )}
              </Link>

              <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-4">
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
                      <span className="text-xs font-medium text-[var(--text-muted)]">
                        {activeProject.rol}
                      </span>
                    )}
                  </div>

                  <Link to={activeDetailPath} className="block group/title">
                    <h2 className="font-display text-2xl leading-[1.12] text-[var(--text-primary)] transition-colors group-hover/title:text-[var(--accent-text)] sm:text-[1.9rem]">
                      {activeProject.titulo}
                    </h2>
                  </Link>

                  {activeProject.descripcion_corta && (
                    <p className="text-sm leading-[1.65] text-[var(--text-secondary)] sm:text-[15px]">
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

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                  <Link
                    to={activeDetailPath}
                    className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[var(--accent-text)] transition-colors hover:underline"
                  >
                    <span>{t('hero.evidenceViewCase')}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <div className="flex items-center gap-1 text-[var(--text-muted)]">
                    {activeProject.repo_url && (
                      <a
                        href={activeProject.repo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${activeProject.titulo} — GitHub`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[var(--border)] bg-[var(--bg)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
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
                        className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[var(--border)] bg-[var(--bg)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Selector interactivo entre proyectos reales */}
            {specimenItems.length > 1 && (
              <div
                role="group"
                aria-label={t('home.specimenSwitcherLabel')}
                className="grid divide-y divide-[var(--border)] border-t border-[var(--border)] bg-[var(--bg)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
              >
                {specimenItems.map((item) => {
                  const isActive = item.id === activeProject.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      aria-pressed={isActive}
                      className={`group flex min-h-14 flex-col items-start justify-center gap-0.5 px-5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
                        isActive
                          ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-[inset_0_2px_0_var(--accent)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="line-clamp-1 font-display text-sm font-semibold" style={{ fontStretch: '86%' }}>
                        {item.titulo}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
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
      </section>

      {/* 2. MÁS PROYECTOS — Contraste de escala */}
      {!loadingData && !errorProy && moreProjects.length > 0 && (
        <Reveal>
          <section aria-labelledby="more-work-heading" className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
              <h2 id="more-work-heading" className="ts-title text-3xl text-[var(--text-primary)] sm:text-4xl">
                {t('home.specimenMoreWork')}
              </h2>
              <Link
                to={getRoutePath(lang, 'projects')}
                className="inline-flex min-h-8 items-center gap-1 text-sm font-medium text-[var(--accent-text)] hover:underline"
              >
                <span>{t('home.viewAll')}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {moreProjects.map((proyecto) => (
                <ProjectCard key={proyecto.id} proyecto={proyecto} />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* 3. ÍNDICE DIRECTO POR NOMBRE */}
      {!loadingData && !errorProy && proyectos.length > 0 && (
        <Reveal>
          <section aria-labelledby="project-index-heading" className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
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

            <div className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
              <div className="hidden grid-cols-12 gap-4 pb-3 text-xs font-semibold text-[var(--text-muted)] md:grid">
                <span className="col-span-5">{t('home.specimenColProject')}</span>
                <span className="col-span-2">{t('home.specimenColCategory')}</span>
                <span className="col-span-2">{t('home.specimenColRole')}</span>
                <span className="col-span-3">{t('home.specimenColStack')}</span>
              </div>

              {proyectos.map((item) => (
                <Link
                  key={item.id}
                  to={getRoutePath(lang, 'projects', { slug: item.slug })}
                  className="group grid gap-2 py-4 transition-colors hover:bg-[var(--surface)] md:grid-cols-12 md:items-center md:gap-4 md:px-2"
                >
                  <div className="flex items-center justify-between gap-2 md:col-span-5">
                    <span
                      className="font-display text-base font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)] sm:text-lg"
                      style={{ fontStretch: '86%' }}
                    >
                      {item.titulo}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-text)] md:hidden"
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
                  <p className="font-mono text-xs text-[var(--text-muted)] md:col-span-3">
                    {item.tecnologias?.length
                      ? item.tecnologias
                          .slice(0, 3)
                          .map((tec) => tec.nombre)
                          .join(', ')
                      : '—'}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* 4. FORMACIÓN Y TRAYECTORIA VERIFICABLE */}
      <Reveal>
        <section aria-labelledby="role-evidence-heading" className="space-y-8">
          <div className="border-b border-[var(--border)] pb-5">
            <h2 id="role-evidence-heading" className="ts-title text-3xl text-[var(--text-primary)] sm:text-4xl">
              {t('home.specimenRoleTitle')}
            </h2>
          </div>

          <div className="grid gap-8 border-b border-[var(--border)] pb-12 lg:grid-cols-12 lg:gap-0">
            {/* Credencial / Educación */}
            <div className="space-y-4 lg:col-span-6 lg:pr-10">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
                  <Award className="h-4 w-4 text-[var(--ochre-text)]" aria-hidden="true" />
                  <span>{t('hero.evidenceCertLabel')}</span>
                </span>
                <Link
                  to={getRoutePath(lang, 'education')}
                  className="text-xs font-medium text-[var(--accent-text)] hover:underline"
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
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline"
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
            <div className="space-y-4 border-t border-[var(--border)] pt-8 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
                  <Briefcase className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>{t('hero.evidenceProjectLabel')}</span>
                </span>
                <Link
                  to={getRoutePath(lang, 'experience')}
                  className="text-xs font-medium text-[var(--accent-text)] hover:underline"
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
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline"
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
          className="rounded-[2px] border border-[var(--band-border)] bg-[var(--band-bg)] p-8 text-[var(--band-text)] sm:p-10 lg:p-12"
        >
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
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
                className="inline-flex h-11 items-center justify-center rounded-[2px] border border-[var(--band-border)] px-4 text-sm font-medium text-[var(--band-text)] transition-colors hover:border-[var(--band-text)]"
              >
                {t('nav.skills')}
              </Link>

              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-1.5 px-2 text-sm font-medium text-[var(--band-muted)] transition-colors hover:text-[var(--band-text)]"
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
