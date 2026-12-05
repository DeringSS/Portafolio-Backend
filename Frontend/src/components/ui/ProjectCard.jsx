import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, FolderGit2, Shield } from 'lucide-react';

export function ProjectCard({ proyecto }) {
  const portada = proyecto.og_image_url || proyecto.imagenes?.[0]?.url || null;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-[#242424] bg-[#181818] transition-colors duration-200 hover:border-[#E6B766]/60"
    >
      <span
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#D33636] via-[#E6B766] to-transparent transition-transform duration-300 group-hover:scale-x-100"
        aria-hidden="true"
      />
      <Link
        to={`/proyectos/${proyecto.slug}`}
        className="relative block aspect-video w-full overflow-hidden bg-[#131313]"
      >
        {portada ? (
          <img
            src={portada}
            alt={proyecto.titulo}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1C1917] to-[#131313] text-[#E6B766]/40">
            <Shield className="h-10 w-10" />
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full border border-[#E6B766]/40 bg-[#131313]/90 px-3 py-1 text-[11px] font-medium tracking-wider text-[#E6B766] uppercase">
          {proyecto.categoria}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to={`/proyectos/${proyecto.slug}`} className="group/title">
          <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#F3F0EA] transition group-hover/title:text-[#E6B766]">
            {proyecto.titulo}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#B5AFA4]">
          {proyecto.descripcion_corta}
        </p>

        {proyecto.tecnologias?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {proyecto.tecnologias.slice(0, 5).map((tec) => (
              <span
                key={tec.id}
                className="rounded-md border border-[#2A2A2A] bg-[#141414] px-2.5 py-0.5 text-xs text-[#CFC9BE]"
              >
                {tec.nombre}
              </span>
            ))}
            {proyecto.tecnologias.length > 5 && (
              <span className="px-1.5 py-0.5 text-xs text-[#8E887E]">
                +{proyecto.tecnologias.length - 5}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-[#222222] pt-4 text-xs">
          <Link
            to={`/proyectos/${proyecto.slug}`}
            className="inline-flex items-center gap-1 font-medium text-[#E6B766] transition hover:underline"
          >
            <span>Ver caso completo</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <div className="flex items-center gap-3 text-[#B5AFA4]">
            {proyecto.repo_url && (
              <a
                href={proyecto.repo_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Repositorio de ${proyecto.titulo}`}
                className="transition hover:text-[#E6B766]"
              >
                <FolderGit2 className="h-4 w-4" />
              </a>
            )}
            {proyecto.demo_url && (
              <a
                href={proyecto.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Demo de ${proyecto.titulo}`}
                className="transition hover:text-[#E6B766]"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
