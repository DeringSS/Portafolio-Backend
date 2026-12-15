import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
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
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { Logo } from '../Logo.jsx';
import { DURATION, EASE_EDITORIAL } from '../ui/MotionPrimitives.jsx';

const ADMIN_NAV = [
  { to: '/admin', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/admin/perfil', label: 'Perfil', icon: UserCog },
  { to: '/admin/proyectos', label: 'Proyectos', icon: FolderKanban },
  { to: '/admin/tecnologias', label: 'Tecnologías', icon: Cpu },
  { to: '/admin/experiencia', label: 'Experiencia', icon: Briefcase },
  { to: '/admin/habilidades', label: 'Habilidades', icon: Wrench },
  { to: '/admin/educacion', label: 'Educación', icon: Award },
  { to: '/admin/cv', label: 'CV (PDF)', icon: FileText },
  { to: '/admin/mensajes', label: 'Mensajes', icon: Mail },
];

function AdminSidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="relative flex h-full flex-col justify-between px-4 py-5">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[var(--gold-bright)] via-[var(--gold)] to-[var(--accent)]"
        aria-hidden="true"
      />
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--gold-border)] bg-[var(--bg)]/80 text-[var(--text-primary)] shadow-[0_0_18px_-8px_var(--gold-glow)]">
              <Logo variant="mark" size={24} title="" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                Panel Admin
              </p>
              <p className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                {user?.nombre || user?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-pressed={isDark}
            title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] transition-colors hover:border-[var(--gold-border)] hover:text-[var(--gold-text)] lg:inline-flex"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav aria-label="Navegación administrativa" className="mt-4">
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
                      `relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all ${
                        isActive
                          ? 'border border-[var(--gold-border)] bg-[var(--gold-soft)] font-medium text-[var(--gold-text)] shadow-[0_0_18px_-8px_var(--gold-glow)]'
                          : 'border border-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span
                            className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-r bg-gradient-to-b from-[var(--gold-bright)] to-[var(--accent)]"
                            aria-hidden="true"
                          />
                        )}
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="mt-6 space-y-2 border-t border-[var(--border)] pt-4">
        <Link
          to="/"
          className="flex w-full items-center justify-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--gold-border-strong)] hover:text-[var(--gold-text)]"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ver portafolio público</span>
        </Link>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--danger)] hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );
}

export function AdminLayout() {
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
    <div className="relative isolate min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <div className="page-atmosphere pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <aside className="card-elevated hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:overflow-y-auto lg:border-r lg:border-[var(--border)]">
        <AdminSidebarContent />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/90 px-4 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2 text-[var(--text-primary)]">
          <Logo variant="mark" size={24} title="" />
          <span className="text-sm font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Panel Admin
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-pressed={isDark}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--gold-border)] hover:text-[var(--gold-text)]"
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
            aria-label="Abrir menú administrativo"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DURATION.fast }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: DURATION.fast, ease: EASE_EDITORIAL }}
              className="card-elevated relative z-10 h-full w-64 max-w-[85vw] overflow-y-auto border-r border-[var(--border)]"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Cerrar menú"
                className="absolute top-3 right-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--gold-border)] hover:text-[var(--gold-text)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <AdminSidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <main className="relative z-10 lg:pl-64">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
