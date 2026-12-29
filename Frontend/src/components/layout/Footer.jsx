import { Link } from 'react-router-dom';
import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { Container } from '../ui/Container.jsx';
import { Logo } from '../Logo.jsx';

const FOOTER_LINKS = [
  { key: 'projects', labelKey: 'nav.projects' },
  { key: 'skills', labelKey: 'nav.skills' },
  { key: 'experience', labelKey: 'nav.experience' },
  { key: 'education', labelKey: 'nav.education' },
  { key: 'about', labelKey: 'nav.about' },
  { key: 'contact', labelKey: 'nav.contact' },
];

export function Footer() {
  const { t } = useTranslation();
  const { perfil, cvUrl } = useSite();
  const lang = useCurrentLang();

  const nombre = perfil?.nombre || 'Dering Salazar';
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t-2 border-[var(--border-strong)] bg-[var(--surface)] py-12 lg:py-14">
      <Container>
        <div className="grid gap-10 md:grid-cols-12">
          {/* Identidad */}
          <div className="space-y-3 md:col-span-5">
            <Link
              to={getRoutePath(lang, 'home')}
              className="ts-title inline-flex items-center gap-2.5 text-lg text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
            >
              <Logo variant="mark" size={24} title="" />
              <span>{nombre}</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {t('footer.tagline')}
            </p>
            <p className="font-mono text-xs text-[var(--text-muted)]">{t('footer.locationLine')}</p>
          </div>

          {/* Navegación y CV */}
          <div className="space-y-3 md:col-span-4">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {t('footer.navigation')}
            </p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              {FOOTER_LINKS.map((item) => (
                <li key={item.key}>
                  <Link
                    to={getRoutePath(lang, item.key)}
                    className="inline-flex min-h-7 items-center py-0.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {t(item.labelKey)}
                  </Link>
                </li>
              ))}
              {cvUrl && (
                <li className="col-span-2 pt-1">
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-7 items-center gap-1 py-0.5 text-xs font-medium text-[var(--accent-text)] transition-colors hover:underline"
                  >
                    <span>{t('footer.cvLink')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Canales directos */}
          <div className="space-y-3 md:col-span-3">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {t('footer.connect')}
            </p>
            <div className="flex flex-col gap-1 text-sm">
              {perfil?.email && (
                <a
                  href={`mailto:${perfil.email}`}
                  className="inline-flex min-h-7 items-center gap-2 py-0.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  <span className="truncate">{perfil.email}</span>
                </a>
              )}
              {perfil?.github_url && (
                <a
                  href={perfil.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-7 items-center gap-2 py-0.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <Github className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}
              {perfil?.linkedin_url && (
                <a
                  href={perfil.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-7 items-center gap-2 py-0.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <Linkedin className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              )}
              {!perfil?.email && !perfil?.github_url && !perfil?.linkedin_url && (
                <Link
                  to={getRoutePath(lang, 'contact')}
                  className="inline-flex min-h-7 items-center gap-2 py-0.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  <span>{t('hero.ctaPrimary')}</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t-2 border-[var(--border)] pt-6 font-mono text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <span>
            © {year} {nombre}. {t('footer.copyright')}
          </span>
          <span className="inline-flex items-center gap-2 uppercase tracking-[0.04em]">
            <span className="retro-led" aria-hidden="true" />
            <span>
              {t('retro.sysOnline')} · /{lang}
            </span>
            <span className="retro-cursor-blink text-[var(--accent-text)]" aria-hidden="true">
              _
            </span>
          </span>
        </div>
      </Container>
    </footer>
  );
}
