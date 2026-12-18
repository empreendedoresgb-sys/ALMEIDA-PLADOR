import { ShieldCheck, Check, Recycle } from 'lucide-react';
import { EN_STANDARDS, QUALITY_PILLARS } from '../data/site';
import { usePageMeta } from '../lib/usePageMeta';

export function QualityPage() {
  usePageMeta(
    'Qualidade, Normas Europeias e Segurança — ALMEIDA PLADUR',
    'Conformidade técnica EN 13964, EN 520, EN 13162–13171, EN ISO 717, EN 13501, Diretiva 89/391/CEE, gestão de resíduos e garantias legais em Portugal.',
  );

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14 space-y-16">
        <header className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            <ShieldCheck className="h-4 w-4" />
            <span>Padrão Europeu & Segurança no Trabalho</span>
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-brand-black">
            Qualidade, segurança e conformidade normativa.
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-brand-grey-muted">
            Os nossos procedimentos seguem referenciais técnicos europeus de construção a seco,
            prevenção de riscos profissionais e respeito ambiental na gestão de resíduos.
          </p>
        </header>

        {/* EN Standards */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-brand-black">
            Normas Técnicas Europeias Aplicáveis
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {EN_STANDARDS.map((std) => (
              <div key={std.code} className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6">
                <span className="inline-block rounded-full bg-brand-blue-tint px-3 py-1 text-xs font-mono font-semibold text-brand-blue">
                  {std.code}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-brand-black">
                  {std.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-grey-muted">
                  {std.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Pillars */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-brand-black">
            Compromissos de Obra e Garantias
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {QUALITY_PILLARS.map((qp) => (
              <div key={qp.title} className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6">
                <h3 className="font-display text-lg font-semibold text-brand-black">{qp.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-grey-muted">
                  {qp.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Condições gerais & Sustentabilidade */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-black">
              Condições Gerais de Trabalho com o Cliente
            </h2>
            <ul className="space-y-2.5 text-sm text-brand-grey-muted">
              {[
                'Orçamentos escritos discriminados e transparentes',
                'Contrato de prestação de serviços claro quando aplicável',
                'Cronograma de execução definido em conjunto',
                'Materiais certificados e adequados a cada zona do imóvel',
                'Garantias legais aplicáveis ao abrigo da legislação portuguesa',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-brand-blue mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-brand-grey-light bg-[#171717] text-white p-8 space-y-4">
            <Recycle className="h-7 w-7 text-brand-blue" />
            <h2 className="font-display text-2xl font-semibold">
              Gestão de Resíduos & Ambiente
            </h2>
            <ul className="space-y-2.5 text-sm text-white/80">
              {[
                'Separação de sobras de gesso cartonado, perfis metálicos e embalagens em obra',
                'Encaminhamento responsável de resíduos de construção e demolição',
                'Otimização de cortes para reduzir desperdício de placas e lã mineral',
                'Prioridade a tintas e massas com baixa emissão para ambientes interiores saudáveis',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-brand-blue mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
