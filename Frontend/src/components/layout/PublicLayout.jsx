import { useEffect } from 'react';
import { useLocation, useOutlet, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { isSupportedLanguage, saveLanguage } from '../../i18n/index.js';
import NotFoundPage from '../../pages/public/NotFoundPage.jsx';
import { Container } from '../ui/Container.jsx';
import { RouteTransition } from '../ui/MotionPrimitives.jsx';
import { Footer } from './Footer.jsx';
import { Navbar } from './Navbar.jsx';

const SEGMENT_TO_SEO_KEY = {
  proyectos: 'projects',
  projects: 'projects',
  habilidades: 'skills',
  skills: 'skills',
  experiencia: 'experience',
  experience: 'experience',
  educacion: 'education',
  education: 'education',
  'sobre-mi': 'about',
  about: 'about',
  contacto: 'contact',
  contact: 'contact',
};

export function PublicLayout() {
  const { lang } = useParams();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const outlet = useOutlet();

  const validLang = !lang || isSupportedLanguage(lang);

  useEffect(() => {
    if (lang && isSupportedLanguage(lang)) {
      if (i18n.language !== lang) {
        i18n.changeLanguage(lang);
      }
      saveLanguage(lang);
    }
  }, [lang, i18n]);

  // Título y descripción dinámicos por idioma y ruta (excepto detalle de proyecto)
  useEffect(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    const sub = isSupportedLanguage(segments[0]) ? segments.slice(1) : segments;

    if (
      validLang &&
      (sub[0] === 'proyectos' || sub[0] === 'projects') &&
      sub.length > 1
    ) {
      return;
    }

    const seoKey = !validLang
      ? 'notFound'
      : sub.length === 0
      ? 'home'
      : SEGMENT_TO_SEO_KEY[sub[0]] || 'notFound';

    document.title = t(`seo.${seoKey}.title`);
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t(`seo.${seoKey}.description`));
    }
  }, [location.pathname, validLang, lang, t]);

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text-primary)]">
      <div className="page-atmosphere pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[var(--cta-bg)] focus:px-3.5 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--cta-text)]"
      >
        {t('a11y.skipToContent')}
      </a>

      <Navbar />

      <main
        id="contenido-principal"
        tabIndex={-1}
        className="relative z-10 min-h-[75vh] flex-1 focus:outline-none"
      >
        <Container className="py-10 sm:py-14 lg:py-16">
          <AnimatePresence
            mode="wait"
            initial={false}
            onExitComplete={() => window.scrollTo(0, 0)}
          >
            <RouteTransition key={location.pathname}>
              {validLang ? outlet : <NotFoundPage />}
            </RouteTransition>
          </AnimatePresence>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
