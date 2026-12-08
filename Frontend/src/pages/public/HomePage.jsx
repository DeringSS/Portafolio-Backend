import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Award, ExternalLink, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { getEducaciones, getProyectos } from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { Badge } from '../../components/ui/Badge.jsx';
import { ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import {
  DURATION,
  EASE_EDITORIAL,
  Reveal,
  StaggerContainer,
  StaggerItem,
} from '../../components/ui/MotionPrimitives.jsx';
import { ProjectCard } from '../../components/ui/ProjectCard.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateViews.jsx';

export default function HomePage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const { perfil, loading: siteLoading, error: siteError, reload } = useSite();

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
    return educaciones.find((e) => e.tipo === 'certificacion') || educaciones[0];
  }, [educaciones]);

  const casoDestacado = proyectos[0] || null;

  if (siteLoading && !perfil) {
    return <LoadingState label={t('states.loading')} />;
  }

  if (siteError && !perfil) {
    return <ErrorState message={siteError} onRetry={reload} />;
  }

  const eyebrowText =
    lang === 'es' && perfil?.rol_titulo
      ? `Costa Rica · ${perfil.rol_titulo}`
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
      {/* HERO */}
      <section aria-labelledby="hero-heading" className="border-b border-[var(--border)] pb-14 lg:pb-20">
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
          className="mb-8 h-px w-full origin-left bg-[var(--border-strong)]"
          aria-hidden="true"
        />

        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Columna izquierda: Propuesta de valor + CTAs */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.base, ease: EASE_EDITORIAL }}
              className="mb-5 inline-flex items-center gap-2 font-mono text-xs tracking-[0.08em] text-[var(--text-muted)] uppercase"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span>{eyebrowText}</span>
            </motion.div>

            <motion.h1
              id="hero-heading"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.base, delay: 0.06, ease: EASE_EDITORIAL }}
              className="text-[clamp(2.15rem,4.5vw,3.5rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-[var(--text-primary)]"
            >
              {headline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.base, delay: 0.12, ease: EASE_EDITORIAL }}
              className="mt-6 max-w-[60ch] text-base leading-[1.65] text-[var(--text-secondary)] sm:text-lg"
            >
              {subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.base, delay: 0.18, ease: EASE_EDITORIAL }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <ButtonLink to={getRoutePath(lang, 'contact')} variant="primary" size="lg" className="group">
                <span>{t('hero.ctaPrimary')}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </ButtonLink>

              <ButtonLink to={getRoutePath(lang, 'projects')} variant="secondary" size="lg">
                <span>{t('hero.ctaSecondary')}</span>
              </ButtonLink>
            </motion.div>
          </div>

          {/* Columna derecha: Señal de credibilidad verificable above-the-fold */}
          <motion.aside
            aria-label={t('hero.evidenceHeader')}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.base, delay: 0.22, ease: EASE_EDITORIAL }}
            className="lg:col-span-5"
          >
            <Card padding="none" className="divide-y divide-[var(--border)]">
              <div className="flex items-center justify-between px-5 py-3.5">
                <span className="font-mono text-xs tracking-[0.08em] text-[var(--text-muted)] uppercase">
                  {t('hero.evidenceHeader')}
                </span>
                <ShieldCheck className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
              </div>

              {/* Bloque 1: Certificación o formación real */}
              <div className="p-5">
                <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] tracking-[0.06em] text-[var(--text-muted)] uppercase">
                  <Award className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>{t('hero.evidenceCertLabel')}</span>
                </div>

                {loadingData ? (
                  <div className="space-y-2 py-1">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--surface-subtle)]" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--surface-subtle)]" />
                  </div>
                ) : credencialDestacada ? (
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {credencialDestacada.titulo}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {credencialDestacada.institucion}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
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
                          className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent-text)] hover:underline"
                        >
                          <span>{t('hero.evidenceVerify')}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    {t('hero.evidenceNoCert')}
                  </p>
                )}
              </div>

              {/* Bloque 2: Caso destacado real */}
              <div className="p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] tracking-[0.06em] text-[var(--text-muted)] uppercase">
                    {t('hero.evidenceProjectLabel')}
                  </span>
                  {casoDestacado?.categoria && (
                    <Badge variant="accent">{casoDestacado.categoria}</Badge>
                  )}
                </div>

                {loadingData ? (
                  <div className="space-y-2 py-1">
                    <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--surface-subtle)]" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-[var(--surface-subtle)]" />
                  </div>
                ) : casoDestacado ? (
                  <div>
                    <Link
                      to={getRoutePath(lang, 'projects', { slug: casoDestacado.slug })}
                      className="text-sm font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
                    >
                      {casoDestacado.titulo}
                    </Link>

                    {casoDestacado.tecnologias?.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {casoDestacado.tecnologias.slice(0, 3).map((tec) => (
                          <Badge key={tec.id} variant="neutral">
                            {tec.nombre}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="mt-3">
                      <Link
                        to={getRoutePath(lang, 'projects', { slug: casoDestacado.slug })}
                        className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent-text)] hover:underline"
                      >
                        <span>{t('hero.evidenceViewCase')}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    {t('hero.evidenceNoProject')}
                  </p>
                )}
              </div>
            </Card>
          </motion.aside>
        </div>
      </section>

      {/* PROYECTOS DESTACADOS */}
      <Reveal>
        <section aria-labelledby="proyectos-destacados-heading">
          <SectionHeading
            index="01 /"
            eyebrow={featuredEyebrow}
            title={t('home.featuredTitle')}
            action={
              <Link
                to={getRoutePath(lang, 'projects')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-text)] transition-colors hover:underline"
              >
                <span>{t('home.viewAll')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          {loadingData ? (
            <LoadingState label={t('states.loading')} />
          ) : errorProy ? (
            <ErrorState message={errorProy} onRetry={() => loadHomeData()} />
          ) : proyectos.length === 0 ? (
            <EmptyState title={t('home.emptyTitle')} description={t('home.emptyDesc')} />
          ) : (
            <StaggerContainer className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {proyectos.map((proyecto) => (
                <StaggerItem key={proyecto.id} className="flex">
                  <ProjectCard proyecto={proyecto} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </section>
      </Reveal>
    </div>
  );
}
