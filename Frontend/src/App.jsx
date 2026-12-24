import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { AuthProvider } from './context/AuthContext.jsx';
import { SiteProvider } from './context/SiteContext.jsx';
import { getSavedLanguage } from './i18n/index.js';
import { getRoutePath } from './lib/routes.js';
import { PublicLayout } from './components/layout/PublicLayout.jsx';
import { ProtectedRoute } from './components/admin/ProtectedRoute.jsx';
import { LoadingState } from './components/ui/StateViews.jsx';
import HomePage from './pages/public/HomePage.jsx';
import NotFoundPage from './pages/public/NotFoundPage.jsx';

// Sitio público (HomePage se carga eager para LCP inmediato; resto bajo demanda)
const AboutPage = lazy(() => import('./pages/public/AboutPage.jsx'));
const ProjectsPage = lazy(() => import('./pages/public/ProjectsPage.jsx'));
const ProjectDetailPage = lazy(() => import('./pages/public/ProjectDetailPage.jsx'));
const ExperiencePage = lazy(() => import('./pages/public/ExperiencePage.jsx'));
const SkillsPage = lazy(() => import('./pages/public/SkillsPage.jsx'));
const EducationPage = lazy(() => import('./pages/public/EducationPage.jsx'));
const ContactPage = lazy(() => import('./pages/public/ContactPage.jsx'));

// Dashboard administrativo (/admin) bajo demanda
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout.jsx').then((mod) => ({ default: mod.AdminLayout }))
);
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage.jsx'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage.jsx'));
const AdminPerfilPage = lazy(() => import('./pages/admin/AdminPerfilPage.jsx'));
const AdminProyectosPage = lazy(() => import('./pages/admin/AdminProyectosPage.jsx'));
const AdminTecnologiasPage = lazy(() => import('./pages/admin/AdminTecnologiasPage.jsx'));
const AdminExperienciaPage = lazy(() => import('./pages/admin/AdminExperienciaPage.jsx'));
const AdminHabilidadesPage = lazy(() => import('./pages/admin/AdminHabilidadesPage.jsx'));
const AdminEducacionPage = lazy(() => import('./pages/admin/AdminEducacionPage.jsx'));
const AdminCvPage = lazy(() => import('./pages/admin/AdminCvPage.jsx'));
const AdminMensajesPage = lazy(() => import('./pages/admin/AdminMensajesPage.jsx'));

function LegacyRedirect({ routeKey }) {
  const { slug } = useParams();
  const lang = getSavedLanguage();
  return <Navigate to={getRoutePath(lang, routeKey, slug ? { slug } : {})} replace />;
}

function RootRedirect() {
  const lang = getSavedLanguage();
  return <Navigate to={`/${lang}`} replace />;
}

export default function App() {
  const { t } = useTranslation();

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
        <AuthProvider>
          <SiteProvider>
            <Suspense
              fallback={
                <div className="min-h-screen bg-[var(--bg)] p-8">
                  <LoadingState label={t('states.loadingView')} />
                </div>
              }
            >
              <Routes>
                {/* Raíz redirige al idioma preferido */}
                <Route path="/" element={<RootRedirect />} />

                {/* Redirecciones legacy sin prefijo de idioma */}
                <Route path="/sobre-mi" element={<LegacyRedirect routeKey="about" />} />
                <Route path="/about" element={<LegacyRedirect routeKey="about" />} />
                <Route path="/proyectos" element={<LegacyRedirect routeKey="projects" />} />
                <Route path="/projects" element={<LegacyRedirect routeKey="projects" />} />
                <Route path="/proyectos/:slug" element={<LegacyRedirect routeKey="projects" />} />
                <Route path="/projects/:slug" element={<LegacyRedirect routeKey="projects" />} />
                <Route path="/experiencia" element={<LegacyRedirect routeKey="experience" />} />
                <Route path="/experience" element={<LegacyRedirect routeKey="experience" />} />
                <Route path="/habilidades" element={<LegacyRedirect routeKey="skills" />} />
                <Route path="/skills" element={<LegacyRedirect routeKey="skills" />} />
                <Route path="/educacion" element={<LegacyRedirect routeKey="education" />} />
                <Route path="/education" element={<LegacyRedirect routeKey="education" />} />
                <Route path="/contacto" element={<LegacyRedirect routeKey="contact" />} />
                <Route path="/contact" element={<LegacyRedirect routeKey="contact" />} />

                {/* Rutas públicas bilingües (/es/* y /en/*) */}
                <Route path="/:lang" element={<PublicLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="sobre-mi" element={<AboutPage />} />
                  <Route path="about" element={<AboutPage />} />
                  <Route path="proyectos" element={<ProjectsPage />} />
                  <Route path="projects" element={<ProjectsPage />} />
                  <Route path="proyectos/:slug" element={<ProjectDetailPage />} />
                  <Route path="projects/:slug" element={<ProjectDetailPage />} />
                  <Route path="experiencia" element={<ExperiencePage />} />
                  <Route path="experience" element={<ExperiencePage />} />
                  <Route path="habilidades" element={<SkillsPage />} />
                  <Route path="skills" element={<SkillsPage />} />
                  <Route path="educacion" element={<EducationPage />} />
                  <Route path="education" element={<EducationPage />} />
                  <Route path="contacto" element={<ContactPage />} />
                  <Route path="contact" element={<ContactPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Login admin */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Panel admin protegido */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="perfil" element={<AdminPerfilPage />} />
                    <Route path="proyectos" element={<AdminProyectosPage />} />
                    <Route path="tecnologias" element={<AdminTecnologiasPage />} />
                    <Route path="experiencia" element={<AdminExperienciaPage />} />
                    <Route path="habilidades" element={<AdminHabilidadesPage />} />
                    <Route path="educacion" element={<AdminEducacionPage />} />
                    <Route path="cv" element={<AdminCvPage />} />
                    <Route path="mensajes" element={<AdminMensajesPage />} />
                  </Route>
                </Route>

                {/* 404 global */}
                <Route element={<PublicLayout />}>
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </SiteProvider>
        </AuthProvider>
        <Analytics />
      </BrowserRouter>
    </MotionConfig>
    </LazyMotion>
  );
}
