import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext.jsx';
import { SiteProvider } from './context/SiteContext.jsx';
import { PublicLayout } from './components/layout/PublicLayout.jsx';
import { AdminLayout } from './components/admin/AdminLayout.jsx';
import { ProtectedRoute } from './components/admin/ProtectedRoute.jsx';
import { LoadingState } from './components/ui/StateViews.jsx';

// Sitio público
const HomePage = lazy(() => import('./pages/public/HomePage.jsx'));
const AboutPage = lazy(() => import('./pages/public/AboutPage.jsx'));
const ProjectsPage = lazy(() => import('./pages/public/ProjectsPage.jsx'));
const ProjectDetailPage = lazy(() => import('./pages/public/ProjectDetailPage.jsx'));
const ExperiencePage = lazy(() => import('./pages/public/ExperiencePage.jsx'));
const SkillsPage = lazy(() => import('./pages/public/SkillsPage.jsx'));
const EducationPage = lazy(() => import('./pages/public/EducationPage.jsx'));
const ContactPage = lazy(() => import('./pages/public/ContactPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage.jsx'));

// Dashboard administrativo (/admin)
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

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <SiteProvider>
            <Suspense
              fallback={
                <div className="min-h-screen bg-[#131313] p-8">
                  <LoadingState label="Cargando vista..." />
                </div>
              }
            >
              <Routes>
                {/* Rutas públicas */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/sobre-mi" element={<AboutPage />} />
                  <Route path="/proyectos" element={<ProjectsPage />} />
                  <Route path="/proyectos/:slug" element={<ProjectDetailPage />} />
                  <Route path="/experiencia" element={<ExperiencePage />} />
                  <Route path="/habilidades" element={<SkillsPage />} />
                  <Route path="/educacion" element={<EducationPage />} />
                  <Route path="/contacto" element={<ContactPage />} />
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

                {/* 404 */}
                <Route element={<PublicLayout />}>
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </SiteProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
