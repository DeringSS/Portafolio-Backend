import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { getProyectos } from '../../lib/api.js';
import { motion } from 'framer-motion';
import { MotionSection } from '../../components/ui/MotionSection.jsx';
import { ProjectCard } from '../../components/ui/ProjectCard.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateViews.jsx';

function renderCta(ctaTexto, ctaLink) {
  const texto = ctaTexto || 'Contactar';
  const raw = (ctaLink || '/contacto').trim();
  const baseClass =
    'inline-flex items-center gap-2 rounded-lg bg-[#D33636] px-5 py-3 text-sm font-medium text-[#F3F0EA] transition hover:bg-[#b82b2b]';

  if (raw === '#contacto') {
    return (
      <Link to="/contacto" className={baseClass}>
        <span>{texto}</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    );
  }

  if (raw.startsWith('/')) {
    return (
      <Link to={raw} className={baseClass}>
        <span>{texto}</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    );
  }

  return (
    <a href={raw} target="_blank" rel="noopener noreferrer" className={baseClass}>
      <span>{texto}</span>
      <ArrowRight className="h-4 w-4" />
    </a>
  );
}

export default function HomePage() {
  const { perfil, loading: siteLoading, error: siteError, reload } = useSite();
  const [proyectos, setProyectos] = useState([]);
  const [loadingProy, setLoadingProy] = useState(true);
  const [errorProy, setErrorProy] = useState(null);

  const loadFeatured = useCallback(async (signal) => {
    setLoadingProy(true);
    setErrorProy(null);
    try {
      let lista = await getProyectos({ destacado: true }, signal);
      if (!Array.isArray(lista) || lista.length === 0) {
        lista = await getProyectos({}, signal);
      }
      setProyectos((lista || []).slice(0, 3));
    } catch (err) {
      if (err.name !== 'AbortError') {
        setErrorProy(err.message || 'No se pudieron cargar los proyectos');
      }
    } finally {
      if (!signal?.aborted) {
        setLoadingProy(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadFeatured(controller.signal);
    return () => controller.abort();
  }, [loadFeatured]);

  if (siteLoading && !perfil) {
    return <LoadingState label="Cargando perfil..." />;
  }

  if (siteError && !perfil) {
    return <ErrorState message={siteError} onRetry={reload} />;
  }

  return (
    <div className="space-y-16">
      <MotionSection>
        <section className="relative overflow-hidden rounded-2xl border border-[#242424] bg-gradient-to-b from-[#191919] to-[#141414] p-7 sm:p-10">
          <motion.span
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-gradient-to-r from-transparent via-[#E6B766]/70 to-[#D33636]/50"
            aria-hidden="true"
          />
          {perfil?.rol_titulo && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#2C2C2C] bg-[#131313] px-3.5 py-1.5 text-xs tracking-wider text-[#E6B766] uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-[#D33636]" />
              <span>{perfil.rol_titulo}</span>
            </div>
          )}

          <h1 className="font-[family-name:var(--font-display)] text-4xl leading-tight font-bold text-[#F3F0EA] sm:text-5xl">
            {perfil?.nombre || 'Dering Salazar'}
          </h1>

          {perfil?.frase_diferenciadora && (
            <p className="mt-4 max-w-2xl font-[family-name:var(--font-display)] text-xl leading-relaxed text-[#E6B766] italic sm:text-2xl">
              “{perfil.frase_diferenciadora}”
            </p>
          )}

          {perfil?.bio_corta && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#B5AFA4]">
              {perfil.bio_corta}
            </p>
          )}

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12, ease: 'easeOut' }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            {renderCta(perfil?.cta_texto, perfil?.cta_link)}
            <Link
              to="/proyectos"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E6B766]/60 bg-[#141414] px-5 py-3 text-sm font-medium text-[#E6B766] transition hover:bg-[#E6B766]/10"
            >
              <span>Explorar proyectos</span>
            </Link>
          </motion.div>
        </section>
      </MotionSection>

      <MotionSection delay={0.08}>
        <section aria-labelledby="proyectos-destacados-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#242424] pb-4">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs tracking-[0.2em] text-[#B5AFA4] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D33636]" aria-hidden="true" />
                <span>Selección</span>
              </div>
              <h2
                id="proyectos-destacados-heading"
                className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#E6B766] sm:text-3xl"
              >
                Proyectos destacados
              </h2>
            </div>

            <Link
              to="/proyectos"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E6B766] transition hover:underline"
            >
              <span>Ver todos</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loadingProy ? (
            <LoadingState label="Cargando proyectos destacados..." />
          ) : errorProy ? (
            <ErrorState message={errorProy} onRetry={() => loadFeatured()} />
          ) : proyectos.length === 0 ? (
            <EmptyState
              title="Aún no hay proyectos publicados"
              description="Los casos de estudio aparecerán aquí en cuanto se publiquen desde el panel administrativo."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {proyectos.map((proyecto) => (
                <ProjectCard key={proyecto.id} proyecto={proyecto} />
              ))}
            </div>
          )}
        </section>
      </MotionSection>
    </div>
  );
}
