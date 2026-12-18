import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../lib/usePageMeta';

export function ServicesPage() {
  const { content } = useSiteContent();
  usePageMeta(
    'Serviços e Especialidades — ALMEIDA PLADUR',
    'Divisórias em pladur, tetos falsos e rebaixados, isolamento térmico e acústico, barramento, acabamentos e pintura e decoração interna no Porto.',
  );

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14 space-y-16">
        <header className="max-w-3xl space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            Especialidades ALMEIDA PLADUR
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-brand-black">
            Divisórias modernas e ambientes renovados.
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-brand-grey-muted">
            Executamos seis áreas principais de especialização técnica, com materiais certificados
            pela União Europeia e acompanhamento contínuo em obra.
          </p>
        </header>

        <div className="space-y-12">
          {content.services.map((srv, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <article
                key={srv.id}
                id={srv.slug}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 sm:p-8 shadow-sm"
              >
                <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                  <div className="relative overflow-hidden rounded-2xl bg-brand-grey-light aspect-[16/10]">
                    <img
                      src={srv.image}
                      alt={srv.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-[#171717]/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                      {srv.imageLabel}
                    </span>
                  </div>
                </div>

                <div className={`lg:col-span-6 space-y-4 ${reversed ? 'lg:order-1' : ''}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-semibold text-brand-blue">
                      ESPECIALIDADE {srv.number}
                    </span>
                    <span className="text-xs font-mono text-brand-grey">
                      {srv.enNorms.join(' · ')}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-brand-black">
                    {srv.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-brand-grey-muted">{srv.description}</p>

                  <ul className="space-y-2 pt-1">
                    {srv.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-brand-black">
                        <Check className="h-4 w-4 shrink-0 text-brand-blue mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="rounded-2xl bg-brand-ivory p-4 text-xs leading-relaxed text-brand-grey-muted">
                    <strong className="text-brand-black">Especificação técnica:</strong>{' '}
                    {srv.technicalDetail}
                  </div>

                  <div className="pt-2">
                    <Link
                      to={`/orcamento?servico=${encodeURIComponent(srv.title)}`}
                      className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white hover:bg-brand-blue-hover transition-colors"
                    >
                      <span>Solicitar orçamento para {srv.shortTitle}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
