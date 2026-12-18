import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail, MessageCircle, Sparkles } from 'lucide-react';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  PROPERTY_TYPES,
  TIMELINE_OPTIONS,
} from '../data/site';
import { useSiteContent } from '../context/SiteContentContext';

const FUNNEL_STAGES = [
  { step: '01', title: 'Descoberta', note: 'Redes sociais & site oficial' },
  { step: '02', title: 'Qualificação', note: 'Tipo de imóvel, serviço & prazo' },
  { step: '03', title: 'Proposta', note: 'Visita técnica & orçamento escrito' },
  { step: '04', title: 'Obra & Garantia', note: 'Execução certificada UE' },
] as const;

export function SalesFunnelSection() {
  const { content } = useSiteContent();
  const [propertyType, setPropertyType] = useState<string>(PROPERTY_TYPES[0]);
  const [service, setService] = useState<string>(content.services[0]?.title ?? 'Pladur e Remodelações');
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1]);
  const [areaM2, setAreaM2] = useState<number>(60);

  const quoteUrl = `/orcamento?servico=${encodeURIComponent(service)}&imovel=${encodeURIComponent(
    propertyType,
  )}&prazo=${encodeURIComponent(timeline)}&area=${areaM2}&origem=funil`;

  const summaryMessage = `Olá ALMEIDA PLADUR! Fiz a qualificação no site: Imóvel: ${propertyType} | Serviço: ${service} | Área aprox.: ${areaM2} m² | Prazo: ${timeline}. Gostaria de agendar avaliação técnica.`;

  return (
    <section
      id="funil-vendas"
      aria-label="Funil de qualificação e orçamento"
      className="relative overflow-hidden bg-[#171717] text-white py-20 sm:py-28"
    >
      <img
        src="/media/service-tetos.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#07111a]/92 via-[#0b1622]/88 to-[#062438]/92"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14 space-y-10">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            <Sparkles className="h-4 w-4" />
            <span>Funil Rápido de Projeto · 60 Segundos</span>
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight">
            Prepare o seu orçamento em 3 passos simples.
          </h2>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            Selecione o tipo de imóvel, a especialidade pretendida e o prazo. Enviamos os seus
            dados pré-preenchidos diretamente para a nossa equipa técnica ou WhatsApp.
          </p>
        </div>

        {/* 4-stage visual funnel track */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {FUNNEL_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3.5 backdrop-blur-md"
            >
              <span className="text-[11px] font-mono font-semibold text-brand-blue">
                ETAPA {stage.step}
              </span>
              <p className="mt-1 font-display text-sm font-semibold text-white">{stage.title}</p>
              <p className="mt-0.5 text-xs text-white/70">{stage.note}</p>
            </div>
          ))}
        </div>

        {/* 3-Step Interactive Qualification Card */}
        <div className="rounded-3xl border border-white/15 bg-black/55 p-6 sm:p-8 lg:p-10 backdrop-blur-xl shadow-2xl space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {/* Step 1 */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
                1. Tipo de Imóvel
              </p>
              <div className="flex flex-wrap gap-2">
                {PROPERTY_TYPES.map((pt) => {
                  const active = propertyType === pt;
                  return (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setPropertyType(pt)}
                      className={`rounded-full px-3.5 py-2 text-xs font-medium transition-all ${
                        active
                          ? 'bg-brand-blue text-white shadow'
                          : 'border border-white/20 bg-white/[0.06] text-white/85 hover:bg-white/15'
                      }`}
                    >
                      {pt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2 */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
                2. Serviço Principal
              </p>
              <div className="flex flex-wrap gap-2">
                {content.services.map((srv) => {
                  const active = service === srv.title;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => setService(srv.title)}
                      className={`rounded-full px-3.5 py-2 text-xs font-medium transition-all ${
                        active
                          ? 'bg-brand-blue text-white shadow'
                          : 'border border-white/20 bg-white/[0.06] text-white/85 hover:bg-white/15'
                      }`}
                    >
                      {srv.shortTitle}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3 */}
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
                3. Prazo & Área Estimada
              </p>
              <div className="flex flex-wrap gap-2">
                {TIMELINE_OPTIONS.map((tl) => {
                  const active = timeline === tl;
                  return (
                    <button
                      key={tl}
                      type="button"
                      onClick={() => setTimeline(tl)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                        active
                          ? 'bg-white text-brand-black shadow'
                          : 'border border-white/20 bg-white/[0.06] text-white/85 hover:bg-white/15'
                      }`}
                    >
                      {tl}
                    </button>
                  );
                })}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-white/80 mb-1.5">
                  <label htmlFor="funnel-area-range">Área aproximada</label>
                  <strong className="font-mono text-white">{areaM2} m²</strong>
                </div>
                <input
                  id="funnel-area-range"
                  name="funnelArea"
                  type="range"
                  min={10}
                  max={500}
                  step={5}
                  value={areaM2}
                  onChange={(e) => setAreaM2(Number(e.target.value))}
                  className="w-full accent-brand-blue"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-t border-white/15 pt-6">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-white/90">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
              <span>
                Seleção atual: <strong>{propertyType}</strong> · <strong>{service}</strong> ·{' '}
                <strong>{areaM2} m²</strong> · <strong>{timeline}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={quoteUrl}
                className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-xs sm:text-sm font-semibold text-white shadow-lg transition-colors hover:bg-brand-blue-hover"
              >
                <span>Avançar para Orçamento</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={buildWhatsAppUrl(content.contacts.whatsappPrimaryHref, summaryMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#15803d] px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-95"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enviar no WhatsApp</span>
              </a>
              <a
                href={buildMailtoUrl(
                  content.contacts.emailHref,
                  `Funil de Projeto (${service}) — ALMEIDA PLADUR`,
                  summaryMessage,
                )}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-3 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Mail className="h-4 w-4" />
                <span>Gmail</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
