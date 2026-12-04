import { Link } from 'react-router-dom';
import { Download, Github, Linkedin, Mail, Shield } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { MotionSection } from '../../components/ui/MotionSection.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

export default function AboutPage() {
  const { perfil, cvUrl, loading, error, reload } = useSite();

  if (loading && !perfil) {
    return <LoadingState label="Cargando biografía..." />;
  }

  if (error && !perfil) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  const bioText = perfil?.bio_larga || perfil?.bio_corta || '';
  const paragraphs = bioText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <MotionSection>
      <PageHeader
        eyebrow="Perfil profesional"
        title="Sobre mí"
        subtitle={perfil?.rol_titulo || undefined}
      />

      {!perfil ? (
        <EmptyState
          title="Perfil no disponible"
          description="No se encontró información de perfil configurada."
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {perfil.frase_diferenciadora && (
              <blockquote className="rounded-xl border-l-4 border-[#D33636] bg-[#181818] px-6 py-5 font-[family-name:var(--font-display)] text-lg leading-relaxed text-[#E6B766] italic">
                “{perfil.frase_diferenciadora}”
              </blockquote>
            )}

            {paragraphs.length > 0 ? (
              <div className="space-y-4 rounded-xl border border-[#242424] bg-[#171717] p-6 sm:p-8">
                {paragraphs.map((text, index) => (
                  <p key={index} className="text-base leading-relaxed text-[#E2DDD4]">
                    {text}
                  </p>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Biografía pendiente"
                description="La biografía detallada aún no ha sido completada."
              />
            )}
          </div>

          <aside className="space-y-5">
            <div className="rounded-xl border border-[#242424] bg-[#171717] p-6">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#E6B766]">
                <Shield className="h-4 w-4 text-[#D33636]" />
                <span>Enlaces directos</span>
              </div>

              <div className="space-y-3 text-sm">
                {perfil.email && (
                  <a
                    href={`mailto:${perfil.email}`}
                    className="flex items-center gap-3 rounded-lg border border-[#262626] bg-[#131313] px-3.5 py-2.5 text-[#CFC9BE] transition hover:border-[#E6B766]/60 hover:text-[#E6B766]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#E6B766]" />
                    <span className="truncate">{perfil.email}</span>
                  </a>
                )}

                {perfil.github_url && (
                  <a
                    href={perfil.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-lg border border-[#262626] bg-[#131313] px-3.5 py-2.5 text-[#CFC9BE] transition hover:border-[#E6B766]/60 hover:text-[#E6B766]"
                  >
                    <Github className="h-4 w-4 shrink-0 text-[#E6B766]" />
                    <span>GitHub</span>
                  </a>
                )}

                {perfil.linkedin_url && (
                  <a
                    href={perfil.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-lg border border-[#262626] bg-[#131313] px-3.5 py-2.5 text-[#CFC9BE] transition hover:border-[#E6B766]/60 hover:text-[#E6B766]"
                  >
                    <Linkedin className="h-4 w-4 shrink-0 text-[#E6B766]" />
                    <span>LinkedIn</span>
                  </a>
                )}

                {cvUrl && (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="flex items-center gap-3 rounded-lg border border-[#E6B766]/60 bg-[#1B1712] px-3.5 py-2.5 font-medium text-[#E6B766] transition hover:bg-[#E6B766] hover:text-[#131313]"
                  >
                    <Download className="h-4 w-4 shrink-0" />
                    <span>Descargar CV (PDF)</span>
                  </a>
                )}
              </div>

              <div className="mt-5 border-t border-[#242424] pt-4">
                <Link
                  to="/contacto"
                  className="block w-full rounded-lg bg-[#D33636] px-4 py-2.5 text-center text-sm font-medium text-[#F3F0EA] transition hover:bg-[#b82b2b]"
                >
                  Enviar mensaje
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </MotionSection>
  );
}
