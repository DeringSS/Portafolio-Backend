import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { saveLanguage } from '../../i18n/index.js';
import { getRoutePath, switchLanguagePath, useCurrentLang } from '../../lib/routes.js';
import { Container } from '../ui/Container.jsx';
import { DURATION, EASE_EDITORIAL } from '../ui/MotionPrimitives.jsx';

const NAV_LINKS = [
  { key: 'projects', labelKey: 'nav.projects' },
  { key: 'skills', labelKey: 'nav.skills' },
  { key: 'experience', labelKey: 'nav.experience' },
  { key: 'education', labelKey: 'nav.education' },
  { key: 'about', labelKey: 'nav.about' },
  { key: 'contact', labelKey: 'nav.contact' },
];

function BrandMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2.5L4.5 5.5v6.2c0 5.4 3.2 9.8 7.5 11.3 4.3-1.5 7.5-5.9 7.5-11.3V5.5L12 2.5z"
        stroke="var(--accent)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.2" fill="var(--text-primary)" />
    </svg>
  );
}

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { perfil, cvUrl } = useSite();
  const { isDark, toggleTheme } = useTheme();
  const lang = useCurrentLang();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const nombre = perfil?.nombre || 'Dering Salazar';

  // Cerrar menú móvil al navegar
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Escape y bloqueo de scroll cuando el menú móvil está abierto
  useEffect(() => {
    if (!mobileOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLanguageChange = (nextLang) => {
    if (nextLang === lang) return;
    saveLanguage(nextLang);
    i18n.changeLanguage(nextLang);
    const nextPath = switchLanguagePath(location.pathname, nextLang);
    navigate(`${nextPath}${location.search}${location.hash}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-3">
        {/* Marca */}
        <Link
          to={getRoutePath(lang, 'home')}
          className="inline-flex min-w-0 items-center gap-2.5 rounded-md py-1 text-sm font-semibold tracking-[-0.02em] text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
        >
          <BrandMark />
          <span className="truncate">{nombre}</span>
        </Link>

        {/* Navegación desktop */}
        <nav aria-label={t('a11y.mainNav')} className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.key}
              to={getRoutePath(lang, item.key)}
              className={({ isActive }) =>
                `relative rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{t(item.labelKey)}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      transition={{ duration: DURATION.fast, ease: EASE_EDITORIAL }}
                      className="absolute right-3 bottom-0.5 left-3 h-0.5 rounded-full bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Utilidades: CV discreto, idioma ES/EN, toggle tema y menú móvil */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {cvUrl && (
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-9 items-center gap-1 rounded-md px-2.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] sm:inline-flex"
            >
              <span>{t('nav.cv')}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          {/* Selector de idioma ES / EN */}
          <div
            className="inline-flex h-9 items-center rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5 font-mono text-xs"
            role="group"
            aria-label={t('a11y.switchLanguage')}
          >
            {['es', 'en'].map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleLanguageChange(code)}
                  aria-pressed={active}
                  className={`rounded px-2 py-1 uppercase transition-colors ${
                    active
                      ? 'bg-[var(--surface-subtle)] font-medium text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>

          {/* Toggle Claro / Oscuro siempre visible y accesible por teclado */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? t('a11y.toggleThemeToLight') : t('a11y.toggleThemeToDark')}
            aria-pressed={isDark}
            title={isDark ? t('a11y.toggleThemeToLight') : t('a11y.toggleThemeToDark')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.span
                  key="sun"
                  initial={{ opacity: 0, rotate: -20, scale: 0.9 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 20, scale: 0.9 }}
                  transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                  className="inline-flex"
                >
                  <Sun className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ opacity: 0, rotate: 20, scale: 0.9 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: -20, scale: 0.9 }}
                  transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                  className="inline-flex"
                >
                  <Moon className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Botón menú móvil */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t('a11y.closeMenu') : t('a11y.openMenu')}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      {/* Menú móvil */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: DURATION.fast, ease: EASE_EDITORIAL }}
            className="overflow-hidden border-t border-[var(--border)] bg-[var(--bg)] md:hidden"
          >
            <Container className="py-4">
              <nav aria-label={t('a11y.mainNav')}>
                <ul className="space-y-1">
                  <li>
                    <NavLink
                      to={getRoutePath(lang, 'home')}
                      end
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[var(--surface-subtle)] text-[var(--accent-text)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]'
                        }`
                      }
                    >
                      <span>{t('nav.home')}</span>
                    </NavLink>
                  </li>
                  {NAV_LINKS.map((item) => (
                    <li key={item.key}>
                      <NavLink
                        to={getRoutePath(lang, item.key)}
                        className={({ isActive }) =>
                          `flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                            isActive
                              ? 'bg-[var(--surface-subtle)] text-[var(--accent-text)]'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]'
                          }`
                        }
                      >
                        <span>{t(item.labelKey)}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>

              {cvUrl && (
                <div className="mt-3 border-t border-[var(--border)] pt-3">
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-md px-3 py-2 font-mono text-xs text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
                  >
                    <span>{t('footer.cvLink')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
