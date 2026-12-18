import { BRAND, CONTACTS } from '../data/site';
import { usePageMeta } from '../lib/usePageMeta';

export function TermsPage() {
  usePageMeta(
    'Termos e Condições — ALMEIDA PLADUR',
    'Condições de utilização do website, orçamentos, garantias legais e direitos dos consumidores da ALMEIDA PLADUR.',
  );

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-8 space-y-8">
        <header className="space-y-3">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            Informação Legal
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-brand-black">
            Termos e Condições
          </h1>
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <strong>Nota de conformidade:</strong> O conteúdo jurídico abaixo serve de base
            informativa e deve ser validado para a atividade concreta e contratos celebrados pela
            empresa.
          </div>
        </header>

        <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-7 sm:p-10 space-y-6 text-sm leading-relaxed text-brand-grey-muted">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              1. Identificação e Objeto
            </h2>
            <p>
              O presente website destina-se à apresentação institucional dos serviços de pladur,
              remodelações, isolamento e design de interiores da{' '}
              <strong className="text-brand-black">{BRAND.name}</strong> ({BRAND.location}) e à
              receção de pedidos de orçamento e contacto.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              2. Orçamentos e Contratação
            </h2>
            <p>
              A submissão de um pedido de orçamento no website não constitui proposta contratual
              vinculativa nem gera preços finais automáticos. Cada orçamento é emitido por escrito
              após avaliação técnica dos trabalhos e condições do imóvel, sendo formalizado mediante
              aceitação expressa e contrato de prestação de serviços quando aplicável.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              3. Direitos dos Consumidores e Garantias Legais
            </h2>
            <p>
              As obras e prestações de serviços executadas regem-se pela legislação portuguesa
              aplicável em matéria de empreitadas, direitos dos consumidores, garantias legais e
              normas de segurança e saúde no trabalho (Diretiva 89/391/CEE).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              4. Propriedade Intelectual
            </h2>
            <p>
              O logótipo oficial {BRAND.name}, fotografias reais de obra e conteúdos deste website
              não podem ser reproduzidos ou utilizados comercialmente sem autorização prévia por
              escrito através de{' '}
              <a href={CONTACTS.emailHref} className="font-semibold text-brand-blue underline">
                {CONTACTS.email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
