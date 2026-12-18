import { BRAND, CONTACTS } from '../data/site';
import { usePageMeta } from '../lib/usePageMeta';

export function PrivacyPage() {
  usePageMeta(
    'Política de Privacidade — ALMEIDA PLADUR',
    'Informação sobre o tratamento de dados pessoais e conformidade RGPD da ALMEIDA PLADUR.',
  );

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-8 space-y-8">
        <header className="space-y-3">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            RGPD · União Europeia & Portugal
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-brand-black">
            Política de Privacidade
          </h1>
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <strong>Nota de conformidade:</strong> Este texto constitui uma minuta informativa
            estruturada segundo o Regulamento Geral sobre a Proteção de Dados (RGPD) e deve ser
            validado juridicamente para a atividade concreta da empresa antes da entrada final em
            produção comercial.
          </div>
        </header>

        <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-7 sm:p-10 space-y-6 text-sm leading-relaxed text-brand-grey-muted">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              1. Responsável pelo Tratamento
            </h2>
            <p>
              Os dados pessoais recolhidos através deste website são tratados pela{' '}
              <strong className="text-brand-black">{BRAND.name}</strong> (promotor{' '}
              {BRAND.promoter}), com área de atuação no {BRAND.location}, contactável através do
              email <strong className="text-brand-black">{CONTACTS.email}</strong> e do telefone{' '}
              {CONTACTS.phonePrimary}.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              2. Finalidade e Base Legal
            </h2>
            <p>
              Tratamos exclusivamente os dados fornecidos nos formulários de pedido de orçamento e de
              contacto (nome, email, telefone, localização da obra, descrição e eventuais
              fotografias) com a finalidade de analisar solicitações, agendar avaliações técnicas,
              elaborar orçamentos e prestar esclarecimentos — com base em diligências
              pré-contratuais e no consentimento expresso do titular.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              3. Conservação e Segurança
            </h2>
            <p>
              Os dados são conservados apenas pelo período necessário à gestão do pedido de
              orçamento, relação contratual e obrigações legais aplicáveis, com controlo de acesso
              restrito e comunicações protegidas por HTTPS.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              4. Direitos do Titular dos Dados
            </h2>
            <p>
              Nos termos do RGPD, o titular pode exercer a qualquer momento os direitos de acesso,
              retificação, apagamento, limitação, oposição e portabilidade através do email{' '}
              <a href={CONTACTS.emailHref} className="font-semibold text-brand-blue underline">
                {CONTACTS.email}
              </a>
              , assistindo-lhe ainda o direito de apresentar reclamação à Comissão Nacional de
              Proteção de Dados (CNPD).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
