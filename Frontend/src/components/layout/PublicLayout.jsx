import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar.jsx';

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-[#131313] text-[#F3F0EA]">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#E6B766] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#131313]"
      >
        Ir al contenido principal
      </a>

      <Sidebar />

      <main id="contenido-principal" className="lg:pl-72">
        <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:px-12 lg:py-14">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
