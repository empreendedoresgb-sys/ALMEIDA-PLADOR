import { useState } from 'react';
import { Facebook, Instagram, Linkedin, Mail, MessageCircle, Phone, Plus, X } from 'lucide-react';
import { TikTokIcon } from './SocialIcons';
import { useSiteContent } from '../context/SiteContentContext';
import { buildMailtoUrl, buildWhatsAppUrl } from '../data/site';
import { buildTrackedOutboundUrl } from '../lib/attribution';

export function WhatsAppFloat() {
  const { content } = useSiteContent();
  const [mobileOpen, setMobileOpen] = useState(false);

  const btnClass =
    'flex h-10 w-10 items-center justify-center rounded-full border border-brand-grey-light bg-white/95 dark:bg-[#161b24]/95 text-brand-black shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-brand-blue hover:text-brand-blue';

  const quickLinks = (
    <>
      <a
        href={buildTrackedOutboundUrl(content.contacts.instagram, 'floating_dock', 'ig')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram ALMEIDA PLADUR"
        title={`Instagram (${content.contacts.instagramHandle})`}
        className={btnClass}
      >
        <Instagram className="h-4 w-4" />
      </a>
      <a
        href={buildTrackedOutboundUrl(content.contacts.facebook, 'floating_dock', 'fb')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook ALMEIDA PLADUR"
        title="Facebook Oficial"
        className={btnClass}
      >
        <Facebook className="h-4 w-4" />
      </a>
      {content.contacts.tiktok && (
        <a
          href={buildTrackedOutboundUrl(content.contacts.tiktok, 'floating_dock', 'tiktok')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="TikTok ALMEIDA PLADUR"
          title={`TikTok (${content.contacts.tiktokHandle})`}
          className={btnClass}
        >
          <TikTokIcon className="h-4 w-4" />
        </a>
      )}
      {content.contacts.linkedin && (
        <a
          href={buildTrackedOutboundUrl(content.contacts.linkedin, 'floating_dock', 'linkedin')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn ALMEIDA PLADUR"
          title={`LinkedIn (${content.contacts.linkedinHandle})`}
          className={btnClass}
        >
          <Linkedin className="h-4 w-4" />
        </a>
      )}
      <a
        href={buildMailtoUrl(content.contacts.emailHref)}
        aria-label="Enviar email via Gmail para ALMEIDA PLADUR"
        title={`Gmail (${content.contacts.email})`}
        className={btnClass}
      >
        <Mail className="h-4 w-4" />
      </a>
      <a
        href={content.contacts.phonePrimaryHref}
        aria-label="Ligar para ALMEIDA PLADUR"
        title={`Ligar (${content.contacts.phonePrimary})`}
        className={btnClass}
      >
        <Phone className="h-4 w-4" />
      </a>
    </>
  );

  return (
    <div className="fixed bottom-5 right-4 sm:right-5 z-40 flex flex-col items-end gap-2">
      <div className="hidden sm:flex flex-col items-end gap-2">{quickLinks}</div>
      {mobileOpen && <div className="flex sm:hidden flex-col items-end gap-2">{quickLinks}</div>}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Fechar canais rápidos' : 'Abrir outros canais de contacto'}
          aria-expanded={mobileOpen}
          className="flex sm:hidden h-10 w-10 items-center justify-center rounded-full border border-brand-grey-light bg-white/95 dark:bg-[#161b24]/95 text-brand-black shadow-lg backdrop-blur-sm"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>

        <a
          href={buildWhatsAppUrl(content.contacts.whatsappPrimaryHref)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar via WhatsApp"
          className="inline-flex items-center gap-2 rounded-full bg-[#15803d] px-4 py-3 text-xs font-semibold text-white shadow-xl transition-transform duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-brand-blue"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="hidden sm:inline">WhatsApp Direto</span>
        </a>
      </div>
    </div>
  );
}
