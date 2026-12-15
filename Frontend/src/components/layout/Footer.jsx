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
    <footer className="relative z-10 border-t border-[var(--border)] bg-[var(--surface)]/45 py-12 lg:py-14">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--gold-border-strong)] to-transparent"
        aria-hidden="true"
      />
      <Container>
        <div className="grid gap-10 md:grid-cols-12">
          {/* Identidad */}
          <div className="space-y-3 md:col-span-5">
            <Link
              to={getRoutePath(lang, 'home')}
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-[-0.02em] text-[var(--text-primary)] transition-colors hover:text-[var(--gold-text)]"
            >
              <Logo variant="mark" size={24} title="" />
              <span>{nombre}</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {t('footer.tagline')}
            </p>
            <p className="font-mono text-xs text-[var(--text-muted)]">Costa Rica · UTC-6</p>
          </div>

          {/* Navegación y CV */}
          <div className="space-y-3 md:col-span-4">
            <p className="font-mono text-xs tracking-[0.08em] text-[var(--gold-text)] uppercase">
              {t('footer.navigation')}
            </p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {FOOTER_LINKS.map((item) => (
                <li key={item.key}>
                  <Link
                    to={getRoutePath(lang, item.key)}
                    className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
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
                    className="inline-flex items-center gap-1 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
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
            <p className="font-mono text-xs tracking-[0.08em] text-[var(--gold-text)] uppercase">
              {t('footer.connect')}
            </p>
            <div className="flex flex-col gap-2.5 text-sm">
              {perfil?.email && (
                <a
                  href={`mailto:${perfil.email}`}
                  className="inline-flex items-center gap-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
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
                  className="inline-flex items-center gap-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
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
                  className="inline-flex items-center gap-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <Linkedin className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-[var(--border)] pt-6 font-mono text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <span>
            © {year} {nombre}. {t('footer.copyright')}
          </span>
          <span>/{lang}</span>
        </div>
      </Container>
    </footer>
  );
}
