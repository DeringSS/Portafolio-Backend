import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar.jsx';

export function PublicLayout() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#131313] text-[#F3F0EA]">
      {/* Capa ambiental minimalista futurista */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="bg-cyber-grid absolute inset-0" />
        <div className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-[#E6B766]/[0.04] blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-[#D33636]/[0.03] blur-3xl" />
      </div>

      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#E6B766] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#131313]"
      >
        Ir al contenido principal
      </a>

      <Sidebar />

      <main id="contenido-principal" className="relative z-10 lg:pl-72">
        <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:px-12 lg:py-14">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
