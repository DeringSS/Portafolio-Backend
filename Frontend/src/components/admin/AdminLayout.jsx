import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import {
  Award,
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Sun,
  UserCog,
  Wrench,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { saveLanguage } from '../../i18n/index.js';
import { Logo } from '../Logo.jsx';
import { Button, ButtonLink } from '../ui/Button.jsx';
import { DURATION, EASE_EDITORIAL } from '../ui/MotionPrimitives.jsx';

const ADMIN_NAV = [
  { to: '/admin', labelKey: 'admin.nav.overview', icon: LayoutDashboard, end: true },
  { to: '/admin/perfil', labelKey: 'admin.nav.profile', icon: UserCog },
  { to: '/admin/proyectos', labelKey: 'admin.nav.projects', icon: FolderKanban },
  { to: '/admin/tecnologias', labelKey: 'admin.nav.technologies', icon: Cpu },
  { to: '/admin/experiencia', labelKey: 'admin.nav.experience', icon: Briefcase },
  { to: '/admin/habilidades', labelKey: 'admin.nav.skills', icon: Wrench },
  { to: '/admin/educacion', labelKey: 'admin.nav.education', icon: Award },
  { to: '/admin/cv', labelKey: 'admin.nav.cv', icon: FileText },
  { to: '/admin/mensajes', labelKey: 'admin.nav.messages', icon: Mail },
];

function LanguageSwitch({ compact = false }) {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language?.slice(0, 2).toLowerCase() === 'en' ? 'en' : 'es';

  const handleChange = (nextLang) => {
    if (nextLang === currentLang) return;
    saveLanguage(nextLang);
    i18n.changeLanguage(nextLang);
  };

  return (
    <div
      className={`inline-flex items-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--bg)] p-0.5 text-xs ${
        compact ? 'h-9' : 'h-8'
      }`}
      role="group"
      aria-label={t('a11y.switchLanguage')}
    >
      {['es', 'en'].map((code) => {
        const active = currentLang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => handleChange(code)}
            aria-pressed={active}
            className={`inline-flex min-h-7 min-w-7 items-center justify-center rounded-[2px] px-2 py-0.5 font-medium uppercase transition-colors ${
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
  );
}

function AdminSidebarContent({ onNavigate }) {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="flex h-full flex-col justify-between px-4 py-5">
      <div>
        <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--border)] pb-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-[2px_2px_0_var(--retro-shadow-color)]">
              <Logo variant="mark" size={22} title="" />
            </div>
            <div className="min-w-0">
              <p className="ts-heading-admin text-sm text-[var(--text-primary)]">
                {t('admin.brand')}
              </p>
              <p className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                {user?.nombre || user?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? t('a11y.toggleThemeToLight') : t('a11y.toggleThemeToDark')}
            aria-pressed={isDark}
            title={isDark ? t('a11y.toggleThemeToLight') : t('a11y.toggleThemeToDark')}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text-secondary)] transition-colors hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] lg:inline-flex"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav aria-label={t('admin.navAria')} className="mt-4">
          <ul className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `relative flex min-h-9 items-center gap-3 rounded-[2px] px-3 py-2 text-sm transition-colors ${
                        isActive
                          ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent-text)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span
                            className="absolute top-1.5 bottom-1.5 left-0 w-[3px] bg-[var(--accent)]"
                            aria-hidden="true"
                          />
                        )}
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t(item.labelKey)}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="mt-6 space-y-2.5 border-t border-[var(--border)] pt-4">
        <div className="hidden items-center justify-between lg:flex">
          <span className="text-xs text-[var(--text-muted)]">{t('a11y.switchLanguage')}</span>
          <LanguageSwitch />
        </div>

        <ButtonLink to="/" variant="secondary" size="sm" className="w-full">
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('admin.viewPublicSite')}</span>
        </ButtonLink>

        <Button variant="dangerOutline" size="sm" onClick={logout} className="w-full">
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('admin.logout')}</span>
        </Button>
      </div>
    </div>
  );
}

export function AdminLayout() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:overflow-y-auto lg:border-r-2 lg:border-[var(--border-strong)] lg:bg-[var(--surface)]">
        <AdminSidebarContent />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b-2 border-[var(--border-strong)] bg-[var(--bg)] px-4 lg:hidden">
        <div className="flex items-center gap-2 text-[var(--text-primary)]">
          <Logo variant="mark" size={24} title="" />
          <span className="ts-heading-admin text-sm text-[var(--text-primary)]">
            {t('admin.brand')}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <LanguageSwitch compact />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? t('a11y.toggleThemeToLight') : t('a11y.toggleThemeToDark')}
            aria-pressed={isDark}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)]"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={t('admin.openMenu')}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0.08 : DURATION.fast }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#111513]/72"
            />
            <m.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: reduced ? 0.08 : DURATION.fast, ease: EASE_EDITORIAL }}
              className="relative z-10 h-full w-64 max-w-[85vw] overflow-y-auto border-r border-[var(--border)] bg-[var(--surface)]"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={t('admin.closeMenu')}
                className="absolute top-3 right-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <AdminSidebarContent onNavigate={() => setMobileOpen(false)} />
            </m.aside>
          </div>
        )}
      </AnimatePresence>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
