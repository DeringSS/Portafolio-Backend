import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, FolderGit2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { Logo } from '../Logo.jsx';
import { Badge } from './Badge.jsx';
import { Card } from './Card.jsx';
import { RetroCornerBrackets } from './RetroPrimitives.jsx';

export function ProjectCard({ proyecto, featured = false }) {
  const { t } = useTranslation();
  const lang = useCurrentLang();

  const portada = proyecto.og_image_url || proyecto.imagenes?.[0]?.url || null;
  const detailPath = getRoutePath(lang, 'projects', { slug: proyecto.slug });
  const isOchreCategory =
    proyecto.categoria === 'Freelance' || proyecto.categoria === 'Laboral';
  const coverLabel = proyecto.rol || proyecto.cliente || proyecto.categoria;

  const media = (
    <Link
      to={detailPath}
      className={`retro-screen relative block overflow-hidden bg-[var(--surface-subtle)] ${
        featured
          ? 'aspect-video border-b-2 border-[var(--border-strong)] lg:col-span-7 lg:aspect-auto lg:min-h-[320px] lg:border-r-2 lg:border-b-0'
          : 'aspect-video w-full border-b-2 border-[var(--border-strong)]'
      }`}
    >
      <RetroCornerBrackets />
      {proyecto.categoria && (
        <span className="pointer-events-none absolute top-2.5 left-2.5 z-10 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg)]/92 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-[var(--text-primary)]">
          {t('retro.caseFile')} // {t(`projectCategories.${proyecto.categoria}`, {
            defaultValue: proyecto.categoria,
          })}
        </span>
      )}
      {portada ? (
        <img
          src={portada}
          alt={proyecto.titulo}
          width={featured ? 960 : 640}
          height={featured ? 540 : 360}
          sizes={
            featured
              ? '(max-width: 1024px) 100vw, 58vw'
              : '(max-width: 768px) 100vw, 50vw'
          }
          loading={featured ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={featured ? 'high' : 'auto'}
          className="h-full w-full object-contain transition-transform duration-200 ease-[var(--ease-out)] group-hover:scale-[1.018]"
        />
      ) : (
        <div className="cover-architectural flex h-full w-full flex-col items-center justify-center gap-3 px-6 py-10">
          <div className="rounded-[2px] border-2 border-[var(--retro-border-ink)] bg-[var(--surface)] p-3.5 text-[var(--text-primary)] shadow-[3px_3px_0_var(--retro-shadow-color)]">
            <Logo variant="mark" size={featured ? 44 : 36} title="" />
          </div>
          {coverLabel && (
            <span className="max-w-full truncate font-mono text-[11px] text-[var(--text-muted)]">
              {coverLabel}
            </span>
          )}
        </div>
      )}
    </Link>
  );

  const body = (
    <div
      className={`flex flex-1 flex-col ${
        featured ? 'justify-between p-6 sm:p-8 lg:col-span-5' : 'p-6'
      }`}
    >
      <div>
        {proyecto.categoria && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant={isOchreCategory ? 'gold' : 'accent'}>
              {t(`projectCategories.${proyecto.categoria}`, {
                defaultValue: proyecto.categoria,
              })}
            </Badge>
          </div>
        )}

        <Link to={detailPath} className="group/title block">
          <h3
            className={`font-display text-[var(--text-primary)] transition-colors group-hover/title:text-[var(--accent-text)] ${
              featured ? 'text-2xl leading-[1.15] sm:text-[1.75rem]' : 'text-xl leading-[1.22]'
            }`}
            style={{ fontStretch: '86%', fontWeight: 660 }}
          >
            {proyecto.titulo}
          </h3>
        </Link>

        {(proyecto.rol || proyecto.cliente) && (
          <p className="mt-2 text-xs font-medium text-[var(--text-muted)]">
            {[proyecto.rol, proyecto.cliente].filter(Boolean).join(' · ')}
          </p>
        )}

        {proyecto.descripcion_corta && (
          <p
            className={`mt-3 text-sm leading-[1.65] text-[var(--text-secondary)] ${
              featured ? 'line-clamp-4 sm:text-[15px]' : 'line-clamp-3'
            }`}
          >
            {proyecto.descripcion_corta}
          </p>
        )}

        {proyecto.tecnologias?.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {proyecto.tecnologias.slice(0, featured ? 5 : 4).map((tec) => (
              <Badge key={tec.id} variant="neutral">
                {tec.nombre}
              </Badge>
            ))}
            {proyecto.tecnologias.length > (featured ? 5 : 4) && (
              <Badge variant="outline">
                +{proyecto.tecnologias.length - (featured ? 5 : 4)}
              </Badge>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs">
        <Link
          to={detailPath}
          className="group/link inline-flex min-h-9 items-center gap-1 py-1.5 font-mono text-xs font-semibold text-[var(--accent-text)] transition-colors hover:underline"
        >
          <span>{t('projects.viewCase')}</span>
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </Link>

        <div className="flex items-center gap-1 text-[var(--text-muted)]">
          {proyecto.repo_url && (
            <a
              href={proyecto.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${proyecto.titulo} — GitHub`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );

  if (featured) {
    return (
      <Card
        as="article"
        interactive
        padding="none"
        className="group grid w-full overflow-hidden lg:grid-cols-12"
      >
        {media}
        {body}
      </Card>
    );
  }

  return (
    <Card
      as="article"
      interactive
      padding="none"
      className="group flex w-full flex-col overflow-hidden"
    >
      {media}
      {body}
    </Card>
  );
}
