import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { ProjectItem } from '../data/projects';

interface ProjectCardProps {
  project: ProjectItem;
  variant?: 'portrait' | 'landscape';
}

export function ProjectCard({ project, variant = 'landscape' }: ProjectCardProps) {
  if (variant === 'portrait') {
    // Signature overlapping editorial card (adapted from reference 203/268 aspect ratio)
    return (
      <Link
        to={`/projetos/${project.slug}`}
        className="group relative block aspect-[203/268] overflow-hidden rounded-2xl bg-[#171717] shadow-[0_14px_34px_rgba(23,23,23,0.14)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_48px_rgba(23,23,23,0.22)]"
      >
        <img
          src={project.coverImage}
          alt={project.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
        />
        <span className="absolute left-3.5 top-3.5 rounded-lg bg-white/88 px-2.5 py-1 text-[11px] font-semibold text-[#171717] backdrop-blur-md">
          {project.category}
        </span>
        <span className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#171717] transition-transform duration-300 group-hover:scale-110 group-hover:bg-brand-blue group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" />
        </span>
        <div className="absolute inset-x-4 bottom-4 text-white">
          <span className="inline-block rounded-full border border-white/30 bg-black/35 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/90">
            {project.stage}
          </span>
          <h3 className="mt-2 font-display text-sm sm:text-base font-semibold leading-snug line-clamp-2">
            {project.title}
          </h3>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/80">
            <MapPin className="h-3.5 w-3.5 text-brand-blue shrink-0" />
            <span>{project.locationLabel}</span>
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/projetos/${project.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-grey-light">
        <img
          src={project.coverImage}
          alt={project.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-full bg-[#171717]/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {project.category}
          </span>
          <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-[#171717] backdrop-blur-sm">
            {project.stage}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-medium text-brand-grey-muted">
            <MapPin className="h-3.5 w-3.5 text-brand-blue" />
            <span>{project.locationLabel}</span>
          </p>
          <h3 className="mt-2 font-display text-lg font-semibold text-brand-black group-hover:text-brand-blue transition-colors">
            {project.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-brand-grey-muted line-clamp-2">
            {project.summary}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-brand-grey-light pt-4 text-xs font-semibold text-brand-black">
          <span>Consultar galeria e detalhe técnico</span>
          <ArrowUpRight className="h-4 w-4 text-brand-blue transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
  );
}
