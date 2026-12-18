import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { WORK_PROCESS_STEPS } from '../data/site';
import { usePageMeta } from '../lib/usePageMeta';

export function ProcessPage() {
  usePageMeta(
    'Processo de Trabalho — ALMEIDA PLADUR',
    'Conheça as 6 etapas da metodologia ALMEIDA PLADUR: primeiro contacto, avaliação técnica, orçamento personalizado, planeamento, execução e entrega.',
  );

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14 space-y-16">
        <header className="max-w-3xl space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            Metodologia em 6 Etapas
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-brand-black">
            Processo de trabalho claro, planeado e acompanhado.
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-brand-grey-muted">
            Cada projeto segue um percurso estruturado para garantir rigor técnico, transparência no
            orçamento e cumprimento integral dos prazos combinados.
          </p>
        </header>

        <div className="space-y-6">
          {WORK_PROCESS_STEPS.map((item) => (
            <div
              key={item.step}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 sm:p-8"
            >
              <div className="lg:col-span-2 flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-blue text-lg font-bold text-white">
                  {item.step}
                </span>
              </div>
              <div className="lg:col-span-4">
                <h2 className="font-display text-2xl font-semibold text-brand-black">
                  {item.title}
                </h2>
                <p className="mt-1 text-sm font-medium text-brand-blue">{item.summary}</p>
              </div>
              <div className="lg:col-span-6">
                <p className="text-sm leading-relaxed text-brand-grey-muted">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <section className="rounded-3xl bg-[#171717] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">
              Pronto para iniciar a avaliação técnica do seu espaço?
            </h2>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/80">
              <li className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-brand-blue" /> Diagnóstico presencial no local
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-brand-blue" /> Proposta escrita discriminada
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-brand-blue" /> Garantia formal pós-obra
              </li>
            </ul>
          </div>
          <Link
            to="/orcamento"
            className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-7 py-3.5 text-sm font-semibold text-white hover:bg-brand-blue-hover"
          >
            <span>Agendar pedido de orçamento</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}
