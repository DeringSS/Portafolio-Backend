import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MotionSection } from '../../components/ui/MotionSection.jsx';

export default function NotFoundPage() {
  return (
    <MotionSection>
      <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-2xl border border-[#242424] bg-[#171717] px-6 py-16 text-center">
        <span className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.25em] text-[#D33636] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D33636]" aria-hidden="true" />
          Error 404
        </span>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl font-bold text-[#E6B766] sm:text-6xl">
          Página no encontrada
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#B5AFA4]">
          La ruta solicitada no existe o fue movida.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg border border-[#E6B766]/70 bg-[#1B1712] px-5 py-2.5 text-sm font-medium text-[#E6B766] transition hover:bg-[#E6B766] hover:text-[#131313]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver al inicio</span>
        </Link>
      </div>
    </MotionSection>
  );
}
