import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Check, Handshake, Leaf, ShieldCheck } from 'lucide-react';
import { MANIFESTO_PILLARS } from '../data/site';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../lib/usePageMeta';

export function AboutPage() {
  const { content } = useSiteContent();
  usePageMeta(
    `Sobre a Empresa — ${content.brand.name}`,
    'Conheça a ALMEIDA PLADUR, promovida por Nandinho de Almeida no Porto e Região Norte. Missão, visão, impacto social e parcerias estratégicas.',
  );

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14 space-y-20">
        {/* Header */}
        <header className="max-w-3xl space-y-5">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            Sobre Nós · Identidade & Posicionamento
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-brand-black">
            {content.brand.name} — {content.brand.slogan}
          </h1>
          <p className="text-lg leading-relaxed text-brand-grey-muted">
            {content.brand.centralMessage}
          </p>
        </header>

        {/* Promotor, Missão e Visão */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-7 space-y-4">
              <span className="inline-block rounded-full bg-brand-blue-tint px-3 py-1 text-xs font-semibold text-brand-blue">
                Enquadramento e Liderança
              </span>
              <h2 className="font-display text-2xl font-semibold text-brand-black">
                Promotor: {content.brand.promoter}
              </h2>
              <p className="text-sm leading-relaxed text-brand-grey-muted">
                Com atuação profissional centrada no {content.brand.location}, a {content.brand.name} nasce com o
                objetivo de elevar o padrão de execução em sistemas de gesso cartonado (pladur),
                remodelação completa, design de interiores e exteriores, e pequenos e médios
                projetos imobiliários.
              </p>
              <p className="text-sm leading-relaxed text-brand-grey-muted">
                {content.brand.valueProposition}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6">
                <h3 className="font-display text-base font-semibold text-brand-blue">Missão</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-grey-muted">
                  {content.brand.mission}
                </p>
              </div>
              <div className="rounded-2xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6">
                <h3 className="font-display text-base font-semibold text-brand-blue">Visão</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-grey-muted">
                  {content.brand.vision}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-3 shadow-lg">
              <img
                src="/media/promotor-nandinho.jpg"
                alt="Nandinho de Almeida — Promotor e Montador Especializado da ALMEIDA PLADUR em obra"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <p className="px-3 pt-3 pb-1 text-xs text-brand-grey-muted">
                Nandinho de Almeida — Promotor e Montador Especializado da ALMEIDA PLADUR em obra.
              </p>
            </div>
          </div>
        </section>

        {/* Valores */}
        <section className="space-y-8">
          <h2 className="font-display text-3xl font-semibold text-brand-black">
            Os 6 pilares da nossa filosofia
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {MANIFESTO_PILLARS.map((p) => (
              <div key={p.code} className="rounded-2xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6">
                <span className="text-xs font-mono font-semibold text-brand-blue">{p.code}</span>
                <h3 className="mt-2 font-display text-lg font-semibold text-brand-black">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-grey-muted">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Impacto Social, Sustentabilidade e Parcerias */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-7 space-y-4">
            <ShieldCheck className="h-6 w-6 text-brand-blue" />
            <h3 className="font-display text-xl font-semibold text-brand-black">Impacto Social</h3>
            <ul className="space-y-2 text-sm text-brand-grey-muted">
              <li className="flex gap-2">
                <Check className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                <span>Transformação de espaços de forma saudável e segura para famílias e empresas.</span>
              </li>
              <li className="flex gap-2">
                <Check className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                <span>Valorização estética e energética do parque imobiliário local.</span>
              </li>
              <li className="flex gap-2">
                <Check className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                <span>Cumprimento rigoroso das normas de construção e segurança na UE.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-7 space-y-4">
            <Leaf className="h-6 w-6 text-brand-blue" />
            <h3 className="font-display text-xl font-semibold text-brand-black">Sustentabilidade</h3>
            <ul className="space-y-2 text-sm text-brand-grey-muted">
              <li className="flex gap-2">
                <Check className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                <span>Utilização de materiais certificados com baixo impacto ambiental.</span>
              </li>
              <li className="flex gap-2">
                <Check className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                <span>Reciclagem e encaminhamento responsável de resíduos de gesso.</span>
              </li>
              <li className="flex gap-2">
                <Check className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                <span>Projetos focados em eficiência térmica e conforto acústico.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-brand-grey-light bg-[#171717] text-white p-7 space-y-4">
            <Handshake className="h-6 w-6 text-brand-blue" />
            <h3 className="font-display text-xl font-semibold">Parcerias & Arquitetos</h3>
            <p className="text-sm text-white/80 leading-relaxed">
              Colaboramos com arquitetos, imobiliárias, investidores e empresas de construção em
              projetos imobiliários e remodelações comerciais.
            </p>
            <div className="pt-2">
              <Link
                to="/contactos"
                className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-blue-hover"
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Propor parceria</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
