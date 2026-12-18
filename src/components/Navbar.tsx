import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  ShieldCheck,
  ArrowUpRight,
  Phone,
  Instagram,
  Facebook,
  Linkedin,
  Mail,
  MessageCircle,
  Sun,
  Moon,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { TikTokIcon } from './SocialIcons';
import { NAV_LINKS, buildMailtoUrl, buildWhatsAppUrl } from '../data/site';
import { buildTrackedOutboundUrl } from '../lib/attribution';
import { useSiteContent } from '../context/SiteContentContext';
import { useTheme } from '../context/ThemeContext';

export function Navbar() {
  const { content, isAdminAuthenticated } = useSiteContent();
  const { isDark, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const solid = !isHome || scrolled || mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        solid
          ? 'bg-white/95 dark:bg-[#0d1117]/95 backdrop-blur-md text-brand-black dark:text-[#f3f4f6] border-b border-brand-grey-light shadow-[0_8px_30px_rgba(23,23,23,0.05)]'
          : 'bg-transparent text-white border-b border-white/20'
      }`}
    >
      <div className="mx-auto flex h-[74px] max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-14">
        <div className="flex items-center">
          <Link to="/" aria-label="ALMEIDA PLADUR — Página inicial" className="shrink-0">
            <BrandLogo
              variant="horizontal"
              surface={solid ? 'light' : 'dark'}
              heightClass="h-8 sm:h-9"
              editable
            />
          </Link>
          <span
            aria-hidden="true"
            className={`hidden xl:block mx-6 h-8 w-px transition-colors ${
              solid ? 'bg-brand-grey-light' : 'bg-white/30'
            }`}
          />
          <span
            className={`hidden xl:inline-block text-xs tracking-wide transition-colors ${
              solid ? 'text-brand-grey-muted' : 'text-white/80'
            }`}
          >
            {content.brand.location}
          </span>
        </div>

        <nav className="hidden lg:flex items-center gap-7 text-[14px] font-medium" aria-label="Navegação principal">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.to || pathname.startsWith(item.to + '/');
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`group relative py-1 transition-opacity hover:opacity-100 ${
                  active ? 'opacity-100 font-semibold' : 'opacity-85'
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 -bottom-1 h-[1.5px] transition-transform duration-300 origin-left ${
                    solid ? 'bg-brand-blue' : 'bg-white'
                  } ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            title={isDark ? 'Modo Claro' : 'Modo Escuro'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
              solid
                ? 'border-brand-grey-light text-brand-black hover:border-brand-blue hover:text-brand-blue'
                : 'border-white/40 text-white hover:bg-white/15'
            }`}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/orcamento"
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-brand-blue px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition-all duration-300 hover:bg-brand-blue-hover hover:-translate-y-0.5"
          >
            <span>Pedir Orçamento</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <Link
            to="/admin"
            aria-label="Área privada de administração"
            title="Painel Administrativo"
            className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              solid
                ? 'border-brand-grey-light text-brand-black hover:border-brand-blue hover:text-brand-blue'
                : 'border-white/40 text-white hover:bg-white/15'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden md:inline">Área Privada</span>
            {isAdminAuthenticated && (
              <span
                aria-label="Administrador autenticado"
                className="h-2 w-2 rounded-full bg-emerald-500"
              />
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border lg:hidden transition-colors ${
              solid
                ? 'border-brand-grey-light text-brand-black hover:bg-brand-ivory'
                : 'border-white/40 text-white hover:bg-white/15'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-brand-grey-light bg-white dark:bg-[#0d1117] px-5 py-6 shadow-xl">
          <nav className="flex flex-col gap-3" aria-label="Menu móvel">
            <Link
              to="/"
              className={`rounded-xl px-3 py-2.5 text-base font-medium ${
                pathname === '/' ? 'bg-brand-blue-tint text-brand-blue' : 'text-brand-black hover:bg-brand-ivory'
              }`}
            >
              Início
            </Link>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-xl px-3 py-2.5 text-base font-medium ${
                  pathname.startsWith(item.to)
                    ? 'bg-brand-blue-tint text-brand-blue'
                    : 'text-brand-black hover:bg-brand-ivory'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-3 border-t border-brand-grey-light pt-5">
            <Link
              to="/orcamento"
              className="flex items-center justify-center gap-2 rounded-full bg-brand-blue px-5 py-3 text-sm font-semibold text-white"
            >
              <span>Solicitar Orçamento Gratuito</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href={content.contacts.phonePrimaryHref}
              className="flex items-center justify-center gap-2 rounded-full border border-brand-grey-light px-5 py-2.5 text-sm font-medium text-brand-black"
            >
              <Phone className="h-4 w-4 text-brand-blue" />
              <span>{content.contacts.phonePrimary}</span>
            </a>
            <div className="flex items-center justify-center gap-3 pt-1">
              <a
                href={buildWhatsAppUrl(content.contacts.whatsappPrimaryHref)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp ALMEIDA PLADUR"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={buildTrackedOutboundUrl(content.contacts.instagram, 'mobile_menu', 'ig')}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram ALMEIDA PLADUR"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-grey-light text-brand-black"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={buildTrackedOutboundUrl(content.contacts.facebook, 'mobile_menu', 'fb')}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook ALMEIDA PLADUR"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-grey-light text-brand-black"
              >
                <Facebook className="h-4 w-4" />
              </a>
              {content.contacts.tiktok && (
                <a
                  href={buildTrackedOutboundUrl(content.contacts.tiktok, 'mobile_menu', 'tiktok')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok ALMEIDA PLADUR"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-grey-light text-brand-black"
                >
                  <TikTokIcon className="h-4 w-4" />
                </a>
              )}
              {content.contacts.linkedin && (
                <a
                  href={buildTrackedOutboundUrl(content.contacts.linkedin, 'mobile_menu', 'linkedin')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn ALMEIDA PLADUR"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-grey-light text-brand-black"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              <a
                href={buildMailtoUrl(content.contacts.emailHref)}
                aria-label="Gmail ALMEIDA PLADUR"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-grey-light text-brand-black"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
