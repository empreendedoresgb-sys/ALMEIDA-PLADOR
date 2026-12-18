import { Mail, MapPin, Phone, MessageCircle, Instagram, Facebook, Linkedin } from 'lucide-react';
import { ContactForm } from '../components/ContactForm';
import { TikTokIcon } from '../components/SocialIcons';
import { useSiteContent } from '../context/SiteContentContext';
import { buildMailtoUrl, buildWhatsAppUrl } from '../data/site';
import { buildTrackedOutboundUrl } from '../lib/attribution';
import { usePageMeta } from '../lib/usePageMeta';

export function ContactPage() {
  const { content } = useSiteContent();
  usePageMeta(
    `Contactos — ${content.brand.name}`,
    'Entre em contacto com a ALMEIDA PLADUR no Porto e Região Norte através de telefone, WhatsApp, email ou formulário online.',
  );

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14 space-y-12">
        <header className="max-w-3xl space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            Atendimento Personalizado
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-brand-black">
            Contacte a ALMEIDA PLADUR.
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-brand-grey-muted">
            Respondemos a pedidos de particulares, arquitetos, imobiliárias e empresas de construção
            no Porto e em toda a Região Norte de Portugal.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-brand-black">
                Canais Oficiais
              </h2>

              <a
                href={content.contacts.phonePrimaryHref}
                className="flex items-center gap-4 rounded-2xl bg-brand-ivory/60 p-4 hover:bg-brand-blue-tint/50 transition-colors"
              >
                <Phone className="h-5 w-5 text-brand-blue shrink-0" />
                <div>
                  <span className="block text-xs text-brand-grey-muted">Telefone Principal</span>
                  <strong className="text-sm font-semibold text-brand-black">
                    {content.contacts.phonePrimary}
                  </strong>
                </div>
              </a>

              <a
                href={content.contacts.phoneSecondaryHref}
                className="flex items-center gap-4 rounded-2xl bg-brand-ivory/60 p-4 hover:bg-brand-blue-tint/50 transition-colors"
              >
                <Phone className="h-5 w-5 text-brand-blue shrink-0" />
                <div>
                  <span className="block text-xs text-brand-grey-muted">Telefone Alternativo</span>
                  <strong className="text-sm font-semibold text-brand-black">
                    {content.contacts.phoneSecondary}
                  </strong>
                </div>
              </a>

              <a
                href={buildWhatsAppUrl(content.contacts.whatsappPrimaryHref)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="h-5 w-5 text-emerald-700 shrink-0" />
                <div>
                  <span className="block text-xs text-emerald-800">WhatsApp Direto (Principal)</span>
                  <strong className="text-sm font-semibold text-emerald-950">
                    Enviar mensagem para {content.contacts.phonePrimary}
                  </strong>
                </div>
              </a>

              <a
                href={buildWhatsAppUrl(content.contacts.whatsappSecondaryHref)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="h-5 w-5 text-emerald-700 shrink-0" />
                <div>
                  <span className="block text-xs text-emerald-800">WhatsApp Alternativo</span>
                  <strong className="text-sm font-semibold text-emerald-950">
                    Enviar mensagem para {content.contacts.phoneSecondary}
                  </strong>
                </div>
              </a>

              <a
                href={buildMailtoUrl(content.contacts.emailHref)}
                className="flex items-center gap-4 rounded-2xl bg-brand-ivory/60 p-4 hover:bg-brand-blue-tint/50 transition-colors"
              >
                <Mail className="h-5 w-5 text-brand-blue shrink-0" />
                <div>
                  <span className="block text-xs text-brand-grey-muted">Gmail / Correio Eletrónico</span>
                  <strong className="text-sm font-semibold text-brand-black break-all">
                    {content.contacts.email}
                  </strong>
                </div>
              </a>

              <div className="flex items-center gap-4 rounded-2xl bg-brand-ivory/60 p-4">
                <MapPin className="h-5 w-5 text-brand-blue shrink-0" />
                <div>
                  <span className="block text-xs text-brand-grey-muted">Localização & Promotor</span>
                  <strong className="text-sm font-semibold text-brand-black">
                    {content.brand.location} · {content.brand.promoter}
                  </strong>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-brand-black">Redes Sociais</h2>
              <p className="text-xs leading-relaxed text-brand-grey-muted">
                Acompanhe os nossos Reels e registos de obra ou envie mensagem direta para pedir um
                orçamento rápido.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={buildTrackedOutboundUrl(content.contacts.instagram, 'contact_page', 'ig')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
                >
                  <Instagram className="h-4 w-4" />
                  <span>Instagram ({content.contacts.instagramHandle})</span>
                </a>
                <a
                  href={buildTrackedOutboundUrl(content.contacts.facebook, 'contact_page', 'fb')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
                >
                  <Facebook className="h-4 w-4" />
                  <span>Facebook Oficial</span>
                </a>
                {content.contacts.tiktok ? (
                  <a
                    href={buildTrackedOutboundUrl(content.contacts.tiktok, 'contact_page', 'tiktok')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
                  >
                    <TikTokIcon className="h-4 w-4" />
                    <span>TikTok ({content.contacts.tiktokHandle})</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-medium text-brand-grey-muted">
                    <TikTokIcon className="h-4 w-4" />
                    <span>TikTok · Em breve</span>
                  </span>
                )}
                {content.contacts.linkedin ? (
                  <a
                    href={buildTrackedOutboundUrl(content.contacts.linkedin, 'contact_page', 'linkedin')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn ({content.contacts.linkedinHandle})</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-medium text-brand-grey-muted">
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn · Em breve</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 sm:p-10 shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-brand-black mb-6">
              Formulário de Contacto
            </h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
