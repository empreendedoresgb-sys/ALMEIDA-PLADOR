import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Expand, MapPin, X } from 'lucide-react';
import { ProjectCard } from '../components/ProjectCard';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../lib/usePageMeta';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { content } = useSiteContent();
  const projects = content.projects;
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveImgIdx(0);
  }, [slug]);

  const project = projects.find((p) => p.slug === slug);
  const related = projects.filter((p) => p.slug !== slug).slice(0, 3);

  usePageMeta(
    project ? `${project.title} — ${content.brand.name}` : `Projeto — ${content.brand.name}`,
    project ? project.summary : 'Detalhe técnico de obra executada pela ALMEIDA PLADUR.',
  );

  if (!project) {
    return (
      <div className="pt-36 pb-24 text-center space-y-4 px-4">
        <h1 className="font-display text-3xl font-semibold text-brand-black">
          Projeto não encontrado
        </h1>
        <p className="text-sm text-brand-grey-muted">
          O projeto que procura não existe ou foi removido.
        </p>
        <Link
          to="/projetos"
          className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar aos projetos</span>
        </Link>
      </div>
    );
  }

  const currentImage = project.gallery[activeImgIdx] ?? project.coverImage;

  return (
    <div className="relative bg-white dark:bg-[#141922] pb-24">
      {/* Signature subtle header band adapted from reference detail layout */}
      <div className="h-48 sm:h-56 w-full bg-brand-ivory border-b border-brand-grey-light" />

      <div className="mx-auto -mt-28 max-w-[1440px] px-4 sm:px-8 lg:px-14">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-brand-grey-muted">
          <Link to="/" className="hover:text-brand-blue">
            Início
          </Link>
          <span>/</span>
          <Link to="/projetos" className="hover:text-brand-blue">
            Projetos
          </Link>
          <span>/</span>
          <span className="font-medium text-brand-black">{project.title}</span>
        </nav>

        {/* Main 2-column detail grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="group relative aspect-[16/11] overflow-hidden rounded-3xl border border-brand-grey-light bg-brand-ivory shadow-lg">
              <img
                src={currentImage}
                alt={`${project.title} — imagem ${activeImgIdx + 1}`}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-[#171717]/80 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                {project.stage}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Ampliar fotografia"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-brand-black shadow hover:bg-brand-blue hover:text-white transition-colors"
              >
                <Expand className="h-4 w-4" />
              </button>
            </div>

            {project.gallery.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {project.gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    aria-label={`Ver imagem ${idx + 1}`}
                    className={`aspect-square overflow-hidden rounded-xl border-2 transition-all ${
                      idx === activeImgIdx
                        ? 'border-brand-blue ring-2 ring-brand-blue/30'
                        : 'border-brand-grey-light opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right sticky technical panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6 rounded-3xl border border-brand-grey-light bg-brand-ivory/50 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-blue px-3 py-1 text-xs font-semibold text-white">
                {project.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-grey-muted">
                <MapPin className="h-3.5 w-3.5 text-brand-blue" />
                {project.locationLabel}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-brand-black leading-tight">
              {project.title}
            </h1>

            <p className="text-sm leading-relaxed text-brand-grey-muted">{project.description}</p>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-brand-black mb-2.5">
                Serviços Aplicados
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.servicesUsed.map((srv) => (
                  <span
                    key={srv}
                    className="rounded-full border border-brand-grey-light bg-white dark:bg-[#151a22] px-3 py-1 text-xs font-medium text-brand-black"
                  >
                    {srv}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-brand-black mb-2.5">
                Destaques Técnicos
              </h2>
              <ul className="space-y-2">
                {project.technicalHighlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2 text-xs text-brand-black/85">
                    <Check className="h-4 w-4 shrink-0 text-brand-blue mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-brand-grey-light flex flex-col gap-3">
              <Link
                to={`/orcamento?servico=${encodeURIComponent(project.servicesUsed[0] ?? 'Divisórias em Pladur')}`}
                className="flex items-center justify-center gap-2 rounded-full bg-brand-blue px-6 py-3.5 text-sm font-semibold text-white hover:bg-brand-blue-hover transition-colors"
              >
                <span>Solicitar orçamento semelhante</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/projetos"
                className="flex items-center justify-center gap-2 rounded-full border border-brand-grey-light bg-white dark:bg-[#151a22] px-6 py-2.5 text-xs font-semibold text-brand-black hover:border-brand-black"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Ver todos os projetos</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Related projects */}
        {related.length > 0 && (
          <section className="mt-20 space-y-6">
            <h2 className="font-display text-2xl font-semibold text-brand-black">
              Outros projetos em obra
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {related.map((item) => (
                <ProjectCard key={item.id} project={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visualização ampliada da fotografia"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Fechar visualização"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#171717]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={currentImage}
            alt={project.title}
            className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
