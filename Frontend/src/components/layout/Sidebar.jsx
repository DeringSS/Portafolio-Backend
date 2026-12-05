import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Github, Linkedin, Menu, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { getInitials } from '../../lib/format.js';

const NAV_ITEMS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/sobre-mi', label: 'Sobre mí' },
  { to: '/proyectos', label: 'Proyectos' },
  { to: '/experiencia', label: 'Experiencia' },
  { to: '/habilidades', label: 'Habilidades' },
  { to: '/educacion', label: 'Educación' },
  { to: '/contacto', label: 'Contacto' },
];

function SidebarContent({ onNavigate, layoutPrefix = 'desktop' }) {
  const { perfil, cvUrl } = useSite();
  const [imgError, setImgError] = useState(false);

  const nombre = perfil?.nombre || 'Dering Salazar';
  const rol = perfil?.rol_titulo || '';
  const fotoUrl = !imgError ? perfil?.foto_url : null;

  useEffect(() => {
    setImgError(false);
  }, [perfil?.foto_url]);

  return (
    <div className="flex h-full flex-col justify-between px-6 py-8">
      {/* Cabecera de identidad */}
      <div>
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#E6B766] bg-[#1B1B1B] shadow-[0_0_24px_rgba(230,183,102,0.12)]">
              {fotoUrl ? (
                <img
                  src={fotoUrl}
                  alt={nombre}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-wider text-[#E6B766]">
                  {getInitials(nombre)}
                </span>
              )}
            </div>
            <span
              className="absolute right-1 bottom-1 inline-flex h-3.5 w-3.5 items-center justify-center"
              title="Disponible para proyectos"
              aria-label="Disponible"
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-[#131313]" />
            </span>
          </div>

          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-wide text-[#F3F0EA]">
            {nombre}
          </h2>

          {rol && (
            <p className="mt-1.5 text-xs leading-relaxed tracking-wide text-[#B5AFA4]">
              {rol}
            </p>
          )}

          {(perfil?.github_url || perfil?.linkedin_url) && (
            <div className="mt-4 flex items-center justify-center gap-3">
              {perfil?.github_url && (
                <a
                  href={perfil.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#2A2A2A] bg-[#181818] text-[#B5AFA4] transition hover:border-[#E6B766]/70 hover:text-[#E6B766]"
                >
                  <Github className="h-4 w-4" />
                </a>
              )}
              {perfil?.linkedin_url && (
                <a
                  href={perfil.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#2A2A2A] bg-[#181818] text-[#B5AFA4] transition hover:border-[#E6B766]/70 hover:text-[#E6B766]"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Navegación principal */}
        <nav aria-label="Navegación principal" className="mt-8 border-t border-[#222222] pt-6">
          <ul className="space-y-1.5">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `group relative flex items-center justify-between rounded-md py-2.5 pr-3 pl-4 text-sm transition-colors ${
                      isActive
                        ? 'bg-[#1B1717] font-medium text-[#E6B766]'
                        : 'text-[#B5AFA4] hover:bg-[#181818] hover:text-[#F3F0EA]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId={`${layoutPrefix}-active-bar`}
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r bg-[#D33636]"
                          aria-hidden="true"
                        />
                      )}
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId={`${layoutPrefix}-active-dot`}
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="h-2 w-2 rounded-full bg-[#D33636]"
                          aria-hidden="true"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Botón Descargar CV */}
      <div className="mt-8 border-t border-[#222222] pt-6">
        {cvUrl ? (
          <a
            href={cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E6B766]/80 bg-[#1A1712] px-4 py-2.5 text-sm font-medium text-[#E6B766] transition hover:bg-[#E6B766] hover:text-[#131313]"
          >
            <Download className="h-4 w-4" />
            <span>Descargar CV</span>
          </a>
        ) : (
          <button
            type="button"
            disabled
            title="CV próximamente disponible"
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-[#2A2A2A] bg-[#171717] px-4 py-2.5 text-sm text-[#78736A]"
          >
            <Download className="h-4 w-4" />
            <span>Descargar CV</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { perfil } = useSite();
  const nombre = perfil?.nombre || 'Dering Salazar';

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      {/* Sidebar fijo desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-72 lg:overflow-y-auto lg:border-r lg:border-[#242424] lg:bg-[#131313]">
        <SidebarContent layoutPrefix="desktop" />
      </aside>

      {/* Cabecera móvil */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#242424] bg-[#131313]/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
          <span className="font-[family-name:var(--font-display)] text-base font-semibold text-[#E6B766]">
            {nombre}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir menú de navegación"
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2A2A2A] bg-[#191919] text-[#F3F0EA] transition hover:border-[#E6B766]"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Panel desplegable móvil */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-[#242424] bg-[#131313]"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Cerrar menú"
                className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A2A2A] bg-[#191919] text-[#B5AFA4] hover:text-[#F3F0EA]"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} layoutPrefix="mobile" />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
