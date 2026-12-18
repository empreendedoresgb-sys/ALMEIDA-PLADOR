import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Play,
} from 'lucide-react';
import { TikTokIcon } from './SocialIcons';
import { SOCIAL_VIDEOS } from '../data/gallery';
import { buildMailtoUrl, buildWhatsAppUrl } from '../data/site';
import { buildTrackedOutboundUrl } from '../lib/attribution';
import { useSiteContent } from '../context/SiteContentContext';

export function SocialMediaHub({ id = 'redes-e-videos' }: { id?: string }) {
  const { content, isAdminAuthenticated } = useSiteContent();
  const [loadedVideos, setLoadedVideos] = useState<Record<string, boolean>>({});

  const activateVideo = (videoId: string) => {
    setLoadedVideos((prev) => ({ ...prev, [videoId]: true }));
  };

  return (
    <section
      id={id}
      className="bg-white dark:bg-[#11161e] py-20 sm:py-24 border-y border-brand-grey-light"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
              Vídeos & Redes Sociais Oficiais
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-brand-black">
              Acompanhe os trabalhos em vídeo e fale connosco num clique.
            </h2>
            <p className="text-sm leading-relaxed text-brand-grey-muted">
              Veja os Reels publicados no Instagram oficial ({content.contacts.instagramHandle}) e
              ligue-se diretamente ao Facebook, TikTok, LinkedIn, WhatsApp ou Gmail da{' '}
              {content.brand.name}.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={buildTrackedOutboundUrl(content.contacts.instagram, 'social_hub_header', 'ig')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-brand-black px-5 py-2.5 text-xs font-semibold text-brand-black transition-colors hover:bg-[#171717] hover:text-white dark:hover:bg-brand-blue dark:hover:border-brand-blue"
            >
              <Instagram className="h-4 w-4" />
              <span>Instagram ({content.contacts.instagramHandle})</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={buildTrackedOutboundUrl(content.contacts.facebook, 'social_hub_header', 'fb')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-brand-grey-light bg-brand-ivory px-5 py-2.5 text-xs font-semibold text-brand-black transition-colors hover:border-brand-blue hover:text-brand-blue"
            >
              <Facebook className="h-4 w-4 text-brand-blue" />
              <span>Página Facebook</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* 3 Official Instagram Reels with Click-to-Load Embed Facade */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SOCIAL_VIDEOS.map((video) => {
              const isLoaded = Boolean(loadedVideos[video.id]);
              return (
                <article
                  key={video.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-brand-grey-light bg-[#171717] text-white shadow-lg"
                >
                  <div className="relative aspect-[4/5] sm:aspect-[9/16] max-h-[480px] w-full overflow-hidden bg-black">
                    {isLoaded ? (
                      <iframe
                        src={video.embedUrl}
                        title={video.title}
                        loading="lazy"
                        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                        allowFullScreen
                        className="h-full w-full border-0 bg-white"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => activateVideo(video.id)}
                        aria-label={`Reproduzir ${video.title}`}
                        className="group relative flex h-full w-full items-center justify-center text-left focus:outline-none focus:ring-2 focus:ring-brand-blue"
                      >
                        <img
                          src={video.posterImage}
                          alt={video.title}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/45"
                        />

                        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2 text-[11px] font-medium">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 backdrop-blur-sm">
                            <Instagram className="h-3.5 w-3.5 text-brand-blue" />
                            <span>{video.label}</span>
                          </span>
                          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-white/85 backdrop-blur-sm">
                            {video.publishedLabel}
                          </span>
                        </div>

                        <div className="relative z-10 flex flex-col items-center gap-3 px-6 text-center">
                          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-blue text-white shadow-xl transition-transform duration-300 group-hover:scale-110">
                            <Play className="h-6 w-6 fill-current ml-0.5" />
                          </span>
                          <span className="rounded-full border border-white/30 bg-black/50 px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-sm">
                            Reproduzir Reel
                          </span>
                        </div>

                        <div className="absolute inset-x-4 bottom-4 text-xs text-white/80">
                          <p className="font-display text-sm font-semibold text-white">
                            {video.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-white/70">
                            Clique para carregar o vídeo oficial do Instagram
                          </p>
                        </div>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#171717] px-5 py-3.5 text-xs">
                    <span className="truncate font-medium text-white/85">{video.title}</span>
                    <a
                      href={buildTrackedOutboundUrl(video.url, 'social_reel', video.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand-blue hover:underline"
                    >
                      <span>Abrir no Instagram</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="text-xs text-brand-grey-muted">
            Reprodução direta via Instagram oficial ({content.contacts.instagramHandle}). Se o seu
            navegador bloquear conteúdos incorporados, clique em «Abrir no Instagram».
          </p>
        </div>

        {/* 6-Card Official Channels & Direct Traffic Dock */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <a
            href={buildTrackedOutboundUrl(content.contacts.instagram, 'channel_card', 'instagram')}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-brand-grey-light bg-brand-ivory/60 dark:bg-[#161c26] p-5 transition-all hover:-translate-y-0.5 hover:border-brand-blue hover:bg-white dark:hover:bg-[#1b222e] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue-tint text-brand-blue">
                <Instagram className="h-5 w-5" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-brand-grey group-hover:text-brand-blue" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-brand-black">
              Instagram Oficial
            </h3>
            <p className="mt-1 text-xs text-brand-grey-muted">
              {content.contacts.instagramHandle} · Reels, obras e acabamentos
            </p>
          </a>

          <a
            href={buildTrackedOutboundUrl(content.contacts.facebook, 'channel_card', 'facebook')}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-brand-grey-light bg-brand-ivory/60 dark:bg-[#161c26] p-5 transition-all hover:-translate-y-0.5 hover:border-brand-blue hover:bg-white dark:hover:bg-[#1b222e] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue-tint text-brand-blue">
                <Facebook className="h-5 w-5" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-brand-grey group-hover:text-brand-blue" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-brand-black">
              Facebook Oficial
            </h3>
            <p className="mt-1 text-xs text-brand-grey-muted">
              {content.brand.name} · Publicações e atualizações de obra
            </p>
          </a>

          {content.contacts.tiktok ? (
            <a
              href={buildTrackedOutboundUrl(content.contacts.tiktok, 'channel_card', 'tiktok')}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-brand-grey-light bg-brand-ivory/60 dark:bg-[#161c26] p-5 transition-all hover:-translate-y-0.5 hover:border-brand-blue hover:bg-white dark:hover:bg-[#1b222e] hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue-tint text-brand-blue">
                  <TikTokIcon className="h-5 w-5" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-brand-grey group-hover:text-brand-blue" />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-brand-black">
                TikTok Oficial
              </h3>
              <p className="mt-1 text-xs text-brand-grey-muted">
                {content.contacts.tiktokHandle} · Vídeos rápidos de transformação
              </p>
            </a>
          ) : (
            <div className="rounded-2xl border border-dashed border-brand-grey-light bg-brand-ivory/40 dark:bg-[#151a22] p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-grey-light text-brand-black">
                  <TikTokIcon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-brand-grey-light px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-grey-muted">
                  Em breve
                </span>
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-brand-black">
                TikTok {content.brand.name}
              </h3>
              <p className="mt-1 text-xs text-brand-grey-muted">
                Perfil oficial TikTok preparado para ligar ao funil comercial.
                {isAdminAuthenticated && (
                  <>
                    {' '}
                    <Link to="/admin" className="font-semibold text-brand-blue underline">
                      Configurar URL
                    </Link>
                  </>
                )}
              </p>
            </div>
          )}

          {content.contacts.linkedin ? (
            <a
              href={buildTrackedOutboundUrl(content.contacts.linkedin, 'channel_card', 'linkedin')}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-brand-grey-light bg-brand-ivory/60 dark:bg-[#161c26] p-5 transition-all hover:-translate-y-0.5 hover:border-brand-blue hover:bg-white dark:hover:bg-[#1b222e] hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue-tint text-brand-blue">
                  <Linkedin className="h-5 w-5" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-brand-grey group-hover:text-brand-blue" />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-brand-black">
                LinkedIn Empresarial
              </h3>
              <p className="mt-1 text-xs text-brand-grey-muted">
                {content.contacts.linkedinHandle} · Parcerias, arquitetura e B2B
              </p>
            </a>
          ) : (
            <div className="rounded-2xl border border-dashed border-brand-grey-light bg-brand-ivory/40 dark:bg-[#151a22] p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-grey-light text-brand-black">
                  <Linkedin className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-brand-grey-light px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-grey-muted">
                  Em breve
                </span>
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-brand-black">
                LinkedIn {content.brand.name}
              </h3>
              <p className="mt-1 text-xs text-brand-grey-muted">
                Canal institucional para arquitetos, imobiliárias e empresas.
                {isAdminAuthenticated && (
                  <>
                    {' '}
                    <Link to="/admin" className="font-semibold text-brand-blue underline">
                      Configurar URL
                    </Link>
                  </>
                )}
              </p>
            </div>
          )}

          <a
            href={buildWhatsAppUrl(content.contacts.whatsappPrimaryHref)}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/35 p-5 transition-all hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/55 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <MessageCircle className="h-5 w-5" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-emerald-950 dark:text-emerald-200">
              WhatsApp Direto
            </h3>
            <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300/90">
              {content.contacts.phonePrimary} · Resposta rápida para orçamentos
            </p>
          </a>

          <a
            href={buildMailtoUrl(content.contacts.emailHref)}
            className="group rounded-2xl border border-brand-grey-light bg-brand-ivory/60 dark:bg-[#161c26] p-5 transition-all hover:-translate-y-0.5 hover:border-brand-blue hover:bg-white dark:hover:bg-[#1b222e] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue-tint text-brand-blue">
                <Mail className="h-5 w-5" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-brand-grey group-hover:text-brand-blue" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-brand-black">
              Gmail Oficial
            </h3>
            <p className="mt-1 text-xs text-brand-grey-muted break-all">
              {content.contacts.email}
            </p>
          </a>
        </div>
      </div>
    </section>
  );
}
