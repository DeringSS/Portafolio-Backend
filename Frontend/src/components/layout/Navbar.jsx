import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { saveLanguage } from '../../i18n/index.js';
import { getRoutePath, switchLanguagePath, useCurrentLang } from '../../lib/routes.js';
import { Container } from '../ui/Container.jsx';
import { Logo } from '../Logo.jsx';
import { DURATION, EASE_EDITORIAL, SPRING_RETRO } from '../ui/MotionPrimitives.jsx';
import { RetroScrollProgress } from '../ui/RetroPrimitives.jsx';

const NAV_LINKS = [
  { key: 'projects', labelKey: 'nav.projects' },
  { key: 'skills', labelKey: 'nav.skills' },
  { key: 'experience', labelKey: 'nav.experience' },
  { key: 'education', labelKey: 'nav.education' },
  { key: 'about', labelKey: 'nav.about' },
  { key: 'contact', labelKey: 'nav.contact' },
];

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
    <header className="sticky top-0 z-40 border-b-2 border-[var(--border-strong)] bg-[var(--bg)] shadow-[0_3px_0_rgba(20,24,22,0.06)]">
      <Container className="flex h-16 items-center justify-between gap-3">
        {/* Marca */}
        <Link
          to={getRoutePath(lang, 'home')}
          className="ts-title inline-flex min-w-0 items-center gap-2.5 rounded-[2px] py-1 text-lg text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
        >
          <Logo variant="mark" size={24} title="" />
          <span className="truncate">{nombre}</span>
          <span className="retro-led hidden sm:inline-block" aria-hidden="true" />
        </Link>

        {/* Navegación desktop */}
        <nav aria-label={t('a11y.mainNav')} className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.key}
              to={getRoutePath(lang, item.key)}
              className={({ isActive }) =>
                `relative rounded-[2px] px-3 py-2 text-[15px] font-medium transition-colors ${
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
                    <m.span
                      layoutId="nav-retro-indicator"
                      transition={SPRING_RETRO}
                      className="absolute right-3 bottom-0.5 left-3 h-[3px] bg-[var(--accent)]"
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
              className="hidden h-9 items-center gap-1 rounded-[2px] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] sm:inline-flex"
            >
              <span>{t('nav.cv')}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          {/* Selector de idioma ES / EN */}
          <div
            className="hidden h-10 items-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] p-0.5 text-xs shadow-[2px_2px_0_var(--retro-shadow-color)] min-[380px]:inline-flex sm:h-9"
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
                  className={`inline-flex min-h-8 min-w-8 items-center justify-center rounded-[2px] px-2.5 py-1 font-medium uppercase transition-colors active:scale-[0.97] sm:min-h-7 sm:min-w-7 sm:px-2 ${
                    active
                      ? 'bg-[var(--text-primary)] text-[var(--bg)]'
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)] shadow-[2px_2px_0_var(--retro-shadow-color)] transition-[transform,box-shadow,border-color,color] duration-150 ease-[var(--ease-out)] active:translate-x-[1.5px] active:translate-y-[1.5px] active:shadow-none hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] motion-reduce:transition-none motion-reduce:active:translate-0 sm:h-9 sm:w-9"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <m.span
                  key="sun"
                  initial={{ opacity: 0, rotate: -20, scale: 0.9 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 20, scale: 0.9 }}
                  transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                  className="inline-flex"
                >
                  <Sun className="h-4 w-4" aria-hidden="true" />
                </m.span>
              ) : (
                <m.span
                  key="moon"
                  initial={{ opacity: 0, rotate: 20, scale: 0.9 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: -20, scale: 0.9 }}
                  transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                  className="inline-flex"
                >
                  <Moon className="h-4 w-4" aria-hidden="true" />
                </m.span>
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)] shadow-[2px_2px_0_var(--retro-shadow-color)] transition-[transform,box-shadow,border-color,color] duration-150 ease-[var(--ease-out)] active:translate-x-[1.5px] active:translate-y-[1.5px] active:shadow-none hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] motion-reduce:transition-none motion-reduce:active:translate-0 sm:h-9 sm:w-9 md:hidden"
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
          <m.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: DURATION.fast, ease: EASE_EDITORIAL }}
            className="border-t-2 border-[var(--border-strong)] bg-[var(--bg)] md:hidden"
          >
            <Container className="py-4">
              <nav aria-label={t('a11y.mainNav')}>
                <ul className="space-y-1">
                  <li>
                    <NavLink
                      to={getRoutePath(lang, 'home')}
                      end
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-[2px] px-3 py-2.5 text-sm font-medium transition-colors ${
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
                          `flex items-center justify-between rounded-[2px] px-3 py-2.5 text-sm font-medium transition-colors ${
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

              <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3 min-[380px]:hidden">
                <span className="text-xs text-[var(--text-muted)]">{t('a11y.switchLanguage')}</span>
                <div
                  className="inline-flex h-9 items-center rounded-[2px] border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs"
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
                        className={`inline-flex min-h-7 min-w-8 items-center justify-center rounded-[2px] px-2.5 py-0.5 font-medium uppercase transition-colors ${
                          active
                            ? 'bg-[var(--text-primary)] text-[var(--bg)]'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {code}
                      </button>
                    );
                  })}
                </div>
              </div>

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
          </m.div>
        )}
      </AnimatePresence>
      <RetroScrollProgress />
    </header>
  );
}
