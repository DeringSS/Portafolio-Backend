import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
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
  Shield,
  UserCog,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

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

  return (
    <div className="flex h-full flex-col justify-between px-5 py-6">
      <div>
        <div className="flex items-center gap-2.5 border-b border-[#242424] pb-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6B766]/60 bg-[#1B1712] text-[#E6B766]">
            <Shield className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-display)] text-base font-semibold text-[#E6B766]">
              Panel Admin
            </p>
            <p className="truncate text-xs text-[#B5AFA4]">{user?.nombre || user?.email}</p>
          </div>
        </div>

        <nav aria-label="Navegación administrativa" className="mt-5">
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
                      `relative flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition ${
                        isActive
                          ? 'bg-[#1B1717] font-medium text-[#E6B766]'
                          : 'text-[#B5AFA4] hover:bg-[#191919] hover:text-[#F3F0EA]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span
                            className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r bg-[#D33636]"
                            aria-hidden="true"
                          />
                        )}
                        <Icon className="h-4 w-4 shrink-0" />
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

      <div className="mt-6 space-y-2 border-t border-[#242424] pt-5">
        <Link
          to="/"
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#2C2C2C] bg-[#171717] px-3.5 py-2 text-xs font-medium text-[#CFC9BE] transition hover:border-[#E6B766]/60 hover:text-[#E6B766]"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Ver portafolio público</span>
        </Link>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#D33636]/40 bg-[#1B1414] px-3.5 py-2 text-xs font-medium text-[#F3F0EA] transition hover:bg-[#D33636]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );
}

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <div data-theme="dark" className="min-h-screen bg-[#131313] text-[#F3F0EA]">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:overflow-y-auto lg:border-r lg:border-[#242424] lg:bg-[#131313]">
        <AdminSidebarContent />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#242424] bg-[#131313]/95 px-4 py-3 backdrop-blur lg:hidden">
        <span className="font-[family-name:var(--font-display)] text-base font-semibold text-[#E6B766]">
          Panel Admin
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir menú administrativo"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A2A2A] bg-[#191919] text-[#F3F0EA]"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/75"
          />
          <aside className="relative z-10 h-full w-64 max-w-[85vw] overflow-y-auto border-r border-[#242424] bg-[#131313]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Cerrar menú"
              className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2A2A] bg-[#191919] text-[#B5AFA4]"
            >
              <X className="h-4 w-4" />
            </button>
            <AdminSidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
