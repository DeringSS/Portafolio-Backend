import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, FolderGit2, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { Badge } from './Badge.jsx';
import { Card } from './Card.jsx';

export function ProjectCard({ proyecto }) {
  const { t } = useTranslation();
  const lang = useCurrentLang();

  const portada = proyecto.og_image_url || proyecto.imagenes?.[0]?.url || null;
  const detailPath = getRoutePath(lang, 'projects', { slug: proyecto.slug });

  return (
    <Card as="article" interactive padding="none" className="group flex flex-col overflow-hidden">
      <Link
        to={detailPath}
        className="relative block aspect-video w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface-subtle)]"
      >
        {portada ? (
          <img
            src={portada}
            alt={proyecto.titulo}
            width={640}
            height={360}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[var(--surface-subtle)] text-[var(--text-muted)]">
            <Shield className="h-9 w-9" aria-hidden="true" />
          </div>
        )}
        {proyecto.categoria && (
          <div className="absolute top-3 left-3">
            <Badge
              variant={
                proyecto.categoria === 'Freelance' || proyecto.categoria === 'Laboral'
                  ? 'goldSolid'
                  : 'accent'
              }
              className={
                proyecto.categoria === 'Freelance' || proyecto.categoria === 'Laboral'
                  ? 'shadow-xs'
                  : 'bg-[var(--bg)]/90 backdrop-blur-xs'
              }
            >
              {t(`projectCategories.${proyecto.categoria}`, {
                defaultValue: proyecto.categoria,
              })}
            </Badge>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <Link to={detailPath} className="group/title block">
          <h3 className="text-lg leading-[1.35] font-semibold tracking-[-0.02em] text-[var(--text-primary)] transition-colors group-hover/title:text-[var(--accent-text)]">
            {proyecto.titulo}
          </h3>
        </Link>

        {(proyecto.rol || proyecto.cliente) && (
          <p className="mt-1.5 font-mono text-xs text-[var(--accent-text)]">
            {[proyecto.rol, proyecto.cliente].filter(Boolean).join(' · ')}
          </p>
        )}

        {proyecto.descripcion_corta && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {proyecto.descripcion_corta}
          </p>
        )}

        {proyecto.tecnologias?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {proyecto.tecnologias.slice(0, 4).map((tec) => (
              <Badge key={tec.id} variant="neutral">
                {tec.nombre}
              </Badge>
            ))}
            {proyecto.tecnologias.length > 4 && (
              <span className="px-1.5 py-0.5 font-mono text-xs text-[var(--text-muted)]">
                +{proyecto.tecnologias.length - 4}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs">
          <Link
            to={detailPath}
            className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)] transition-colors hover:underline"
          >
            <span>{t('projects.viewCase')}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <div className="flex items-center gap-3 text-[var(--text-muted)]">
            {proyecto.repo_url && (
              <a
                href={proyecto.repo_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${proyecto.titulo} — GitHub`}
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                <FolderGit2 className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {proyecto.demo_url && (
              <a
                href={proyecto.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${proyecto.titulo} — Demo`}
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
