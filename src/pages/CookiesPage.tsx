import { BRAND, CONTACTS } from '../data/site';
import { usePageMeta } from '../lib/usePageMeta';

export function CookiesPage() {
  usePageMeta(
    'Política de Cookies — ALMEIDA PLADUR',
    'Informação sobre a utilização de cookies técnicos e preferências de consentimento no website da ALMEIDA PLADUR.',
  );

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-8 space-y-8">
        <header className="space-y-3">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            Transparência Digital
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-brand-black">
            Política de Cookies
          </h1>
        </header>

        <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-7 sm:p-10 space-y-6 text-sm leading-relaxed text-brand-grey-muted">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              1. O que são cookies e armazenamento local?
            </h2>
            <p>
              Os cookies e tecnologias equivalentes (como armazenamento local do navegador) permitem
              garantir o funcionamento técnico do website, recordar a sua escolha de consentimento e
              assegurar uma navegação segura.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              2. Categorias utilizadas neste website
            </h2>
            <ul className="list-disc list-inside space-y-1.5">
              <li>
                <strong className="text-brand-black">Cookies estritamente necessários:</strong>{' '}
                registam a sua opção de consentimento e protegem a submissão de formulários.
              </li>
              <li>
                <strong className="text-brand-black">Analíticos (opcionais):</strong> apenas
                ativados mediante aceitação explícita no banner de consentimento.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-brand-black">
              3. Gestão de preferências
            </h2>
            <p>
              Pode alterar ou limpar os cookies a qualquer momento nas definições do seu navegador ou
              contactar a {BRAND.name} através de{' '}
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
