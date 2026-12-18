import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Instagram, Facebook, Linkedin, MessageCircle } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { TikTokIcon } from './SocialIcons';
import { LEGAL_LINKS, NAV_LINKS, buildMailtoUrl, buildWhatsAppUrl } from '../data/site';
import { buildTrackedOutboundUrl } from '../lib/attribution';
import { useSiteContent } from '../context/SiteContentContext';

export function Footer() {
  const { content } = useSiteContent();
  return (
    <footer className="bg-[#171717] text-white">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo variant="stacked" surface="dark" heightClass="h-20" editable />
            <p className="font-display text-lg font-medium text-white">
              {content.brand.slogan}
            </p>
            <p className="text-sm leading-relaxed text-white/70 max-w-sm">
              {content.brand.centralMessage}
            </p>
            <p className="text-xs font-medium uppercase tracking-wider text-brand-blue">
              {content.brand.lema}
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
              Navegação
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/85">
              <li>
                <Link to="/" className="hover:text-brand-blue transition-colors">
                  Página Inicial
                </Link>
              </li>
              {NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-brand-blue transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/projetos#galeria-completa" className="hover:text-brand-blue transition-colors">
                  Galeria Completa
                </Link>
              </li>
              <li>
                <Link to="/orcamento" className="text-brand-blue font-medium hover:underline">
                  Pedir Orçamento
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
              Especialidades
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/85">
              {content.services.map((srv) => (
                <li key={srv.id}>
                  <Link
                    to={`/servicos#${srv.slug}`}
                    className="hover:text-brand-blue transition-colors"
                  >
                    {srv.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
              Contactos Diretos
            </h3>
            <ul className="space-y-3 text-sm text-white/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-brand-blue mt-0.5" />
                <span>{content.brand.location}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-brand-blue mt-0.5" />
                <div className="flex flex-col">
                  <a href={content.contacts.phonePrimaryHref} className="hover:text-brand-blue">
                    {content.contacts.phonePrimary}
                  </a>
                  <a href={content.contacts.phoneSecondaryHref} className="text-white/65 hover:text-brand-blue text-xs mt-0.5">
                    {content.contacts.phoneSecondary}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brand-blue mt-0.5" />
                <a href={content.contacts.emailHref} className="hover:text-brand-blue break-all">
                  {content.contacts.email}
                </a>
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={buildTrackedOutboundUrl(content.contacts.instagram, 'footer', 'ig')}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram ALMEIDA PLADUR"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:border-brand-blue hover:bg-brand-blue transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={buildTrackedOutboundUrl(content.contacts.facebook, 'footer', 'fb')}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook ALMEIDA PLADUR"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:border-brand-blue hover:bg-brand-blue transition-colors"
              >
                <Facebook className="h-4 w-4" />
              </a>
              {content.contacts.tiktok && (
                <a
                  href={buildTrackedOutboundUrl(content.contacts.tiktok, 'footer', 'tiktok')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok ALMEIDA PLADUR"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:border-brand-blue hover:bg-brand-blue transition-colors"
                >
                  <TikTokIcon className="h-4 w-4" />
                </a>
              )}
              {content.contacts.linkedin && (
                <a
                  href={buildTrackedOutboundUrl(content.contacts.linkedin, 'footer', 'linkedin')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn ALMEIDA PLADUR"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:border-brand-blue hover:bg-brand-blue transition-colors"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              <a
                href={buildWhatsAppUrl(content.contacts.whatsappPrimaryHref)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp ALMEIDA PLADUR"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:border-[#15803d] hover:bg-[#15803d] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={buildMailtoUrl(content.contacts.emailHref)}
                aria-label="Gmail ALMEIDA PLADUR"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:border-brand-blue hover:bg-brand-blue transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/60">
          <p>© {new Date().getFullYear()} {content.brand.name}. Todos os direitos reservados.</p>
          <div className="flex flex-wrap items-center gap-5">
            {LEGAL_LINKS.map((item) => (
              <Link key={item.to} to={item.to} className="hover:text-white transition-colors">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
