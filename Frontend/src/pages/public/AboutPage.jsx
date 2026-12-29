import { useEffect, useState } from 'react';
import { ArrowUpRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { getInitials } from '../../lib/format.js';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateViews.jsx';

export default function AboutPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const { perfil, cvUrl, loading, error, reload } = useSite();
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [perfil?.foto_url]);

  if (loading && !perfil) {
    return <LoadingState label={t('states.loading')} />;
  }

  if (error && !perfil) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  const nombre = perfil?.nombre || 'Dering Salazar';
  const fotoUrl = !imgError ? perfil?.foto_url : null;
  const bioText = perfil?.bio_larga || perfil?.bio_corta || '';
  const paragraphs = bioText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div>
      <SectionHeading
        as="h1"
        eyebrow={t('about.eyebrow')}
        title={t('about.title')}
        subtitle={perfil?.rol_titulo || undefined}
      />

      {!perfil ? (
        <EmptyState title={t('about.emptyTitle')} description={t('about.emptyDesc')} />
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Narrativa principal */}
          <div className="space-y-8 lg:col-span-8">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[2px] border-2 border-[var(--retro-border-ink)] bg-[var(--surface-subtle)] shadow-[3px_3px_0_var(--retro-shadow-color)]">
                {fotoUrl ? (
                  <img
                    src={fotoUrl}
                    alt={nombre}
                    width={56}
                    height={56}
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                    {getInitials(nombre)}
                  </span>
                )}
              </div>
              <div>
                <p className="font-display text-base font-semibold text-[var(--text-primary)]">{nombre}</p>
                <p className="font-mono text-xs text-[var(--text-muted)]">
                  {perfil.ubicacion || t('about.defaultLocation')} · {t('about.timezone')}
                </p>
              </div>
            </div>

            {perfil.frase_diferenciadora && (
              <blockquote className="font-display rounded-[2px] border-2 border-[var(--border-strong)] border-l-4 border-l-[var(--accent)] bg-[var(--surface)] py-5 pr-5 pl-6 text-xl leading-[1.35] font-medium text-[var(--text-primary)] shadow-[4px_4px_0_var(--retro-shadow-color)] sm:text-2xl">
                {perfil.frase_diferenciadora}
              </blockquote>
            )}

            {paragraphs.length > 0 ? (
              <div className="max-w-[65ch] space-y-5 text-base leading-[1.7] text-[var(--text-secondary)]">
                {paragraphs.map((text, index) => (
                  <p key={index}>{text}</p>
                ))}
              </div>
            ) : (
              <EmptyState title={t('about.bioPendingTitle')} description={t('about.bioPendingDesc')} />
            )}
          </div>

          {/* Barra lateral de contacto y CV */}
          <aside className="lg:col-span-4">
            <Card padding="md" className="space-y-5 lg:sticky lg:top-24">
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                {t('about.directLinks')}
              </p>

              <div className="space-y-2.5 text-sm">
                {perfil.email && (
                  <a
                    href={`mailto:${perfil.email}`}
                    className="flex items-center gap-3 rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-[var(--text-secondary)] transition-[transform,box-shadow,border-color,color] duration-150 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] hover:shadow-[3px_3px_0_var(--retro-shadow-accent)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                    <span className="truncate">{perfil.email}</span>
                  </a>
                )}

                {perfil.github_url && (
                  <a
                    href={perfil.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-[var(--text-secondary)] transition-[transform,box-shadow,border-color,color] duration-150 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] hover:shadow-[3px_3px_0_var(--retro-shadow-accent)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Github className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>GitHub</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  </a>
                )}

                {perfil.linkedin_url && (
                  <a
                    href={perfil.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-[var(--text-secondary)] transition-[transform,box-shadow,border-color,color] duration-150 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] hover:shadow-[3px_3px_0_var(--retro-shadow-accent)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Linkedin className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>LinkedIn</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  </a>
                )}

                {cvUrl && (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="flex items-center justify-between gap-3 rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 font-mono text-xs font-medium text-[var(--text-primary)] transition-[transform,box-shadow,border-color] duration-150 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:border-[var(--retro-border-ink)] hover:shadow-[3px_3px_0_var(--retro-shadow-accent)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Download className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>{t('about.downloadCv')}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="border-t border-[var(--border)] pt-4">
                <ButtonLink to={getRoutePath(lang, 'contact')} variant="specimen" className="w-full">
                  <span>{t('about.sendMessage')}</span>
                </ButtonLink>
              </div>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
