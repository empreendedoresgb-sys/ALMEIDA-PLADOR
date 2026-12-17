import { MessageCircle } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

export function WhatsAppFloat() {
  const { content } = useSiteContent();
  return (
    <a
      href={content.contacts.whatsappPrimaryHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar via WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#15803d] px-4 py-3 text-xs font-semibold text-white shadow-xl transition-transform duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-brand-blue"
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">WhatsApp Direto</span>
    </a>
  );
}
