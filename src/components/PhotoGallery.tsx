import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, MessageCircle, X } from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  GALLERY_PHOTOS,
  type GalleryCategory,
  type GalleryPhoto,
} from '../data/gallery';
import { buildWhatsAppUrl } from '../data/site';
import { useSiteContent } from '../context/SiteContentContext';

function getBadgeClass(badge: GalleryPhoto['badge']): string {
  switch (badge) {
    case 'Concluído':
      return 'bg-emerald-500/90 text-white';
    case 'Antes & Depois':
      return 'bg-brand-blue text-white';
    case 'Referência de projeto':
      return 'bg-white/90 text-[#171717]';
    default:
      return 'bg-[#171717]/85 text-white';
  }
}

export function PhotoGallery({
  compact = false,
  maxItems = 8,
}: {
  compact?: boolean;
  maxItems?: number;
}) {
  const { content } = useSiteContent();
  const [category, setCategory] = useState<'Todas' | GalleryCategory>('Todas');
  const [activeId, setActiveId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const counts = new Map<GalleryCategory, number>();
    for (const cat of GALLERY_CATEGORIES) counts.set(cat, 0);
    for (const photo of GALLERY_PHOTOS) {
      counts.set(photo.category, (counts.get(photo.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    if (compact) return GALLERY_PHOTOS.slice(0, maxItems);
    if (category === 'Todas') return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter((p) => p.category === category);
  }, [compact, maxItems, category]);

  const activeIndex = useMemo(
    () => (activeId ? filtered.findIndex((p) => p.id === activeId) : -1),
    [filtered, activeId],
  );
  const activePhoto = activeIndex >= 0 ? filtered[activeIndex] : null;

  useEffect(() => {
    if (!activePhoto) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveId(null);
      } else if (e.key === 'ArrowLeft') {
        setActiveId(filtered[(activeIndex - 1 + filtered.length) % filtered.length]?.id ?? null);
      } else if (e.key === 'ArrowRight') {
        setActiveId(filtered[(activeIndex + 1) % filtered.length]?.id ?? null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activePhoto, activeIndex, filtered]);

  const goPrev = () => {
    if (filtered.length === 0 || activeIndex < 0) return;
    setActiveId(filtered[(activeIndex - 1 + filtered.length) % filtered.length].id);
  };

  const goNext = () => {
    if (filtered.length === 0 || activeIndex < 0) return;
    setActiveId(filtered[(activeIndex + 1) % filtered.length].id);
  };

  return (
    <div className="space-y-6">
      {!compact && (
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filtrar galeria fotográfica por categoria"
        >
          <button
            type="button"
            onClick={() => setCategory('Todas')}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              category === 'Todas'
                ? 'bg-[#171717] dark:bg-brand-blue text-white'
                : 'bg-brand-ivory text-brand-black hover:bg-brand-grey-light'
            }`}
          >
            Todas ({GALLERY_PHOTOS.length})
          </button>
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-brand-blue text-white'
                  : 'bg-brand-ivory text-brand-black hover:bg-brand-grey-light'
              }`}
            >
              {cat} ({categoryCounts.get(cat) ?? 0})
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {filtered.map((photo) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveId(photo.id)}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-brand-grey-light bg-brand-ivory text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-blue/50 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-brand-blue"
          >
            <img
              src={photo.src}
              alt={photo.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-90 transition-opacity group-hover:opacity-100"
            />
            <span
              className={`pointer-events-none absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${getBadgeClass(photo.badge)}`}
            >
              {photo.badge}
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <Expand className="h-3.5 w-3.5" />
            </span>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-4 text-white">
              <p className="text-[10px] font-medium uppercase tracking-wider text-white/75">
                {photo.category}
              </p>
              <h3 className="mt-0.5 font-display text-xs sm:text-sm font-semibold leading-snug line-clamp-2">
                {photo.title}
              </h3>
            </div>
          </button>
        ))}
      </div>

      {compact && (
        <div className="flex justify-center pt-2">
          <Link
            to="/projetos#galeria-completa"
            className="inline-flex items-center gap-2 rounded-full border border-brand-black px-6 py-3 text-xs font-semibold text-brand-black transition-colors hover:bg-[#171717] hover:text-white dark:hover:bg-brand-blue dark:hover:border-brand-blue"
          >
            <span>Ver galeria completa ({GALLERY_PHOTOS.length} fotografias)</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveId(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#171717] text-white shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getBadgeClass(activePhoto.badge)}`}>
                  {activePhoto.badge}
                </span>
                <span className="truncate text-xs text-white/70">{activePhoto.category}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-mono text-white/70">
                  {activeIndex + 1} / {filtered.length}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  aria-label="Fechar pré-visualização"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex flex-1 items-center justify-center bg-black/60 p-3 sm:p-6 min-h-0">
              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                className="max-h-[65vh] w-auto max-w-full rounded-xl object-contain"
              />
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Fotografia anterior"
                    className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white hover:bg-brand-blue"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Próxima fotografia"
                    className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white hover:bg-brand-blue"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 px-4 py-4 sm:px-6">
              <div className="min-w-0">
                <h3 className="font-display text-base sm:text-lg font-semibold text-white">
                  {activePhoto.title}
                </h3>
                <p className="mt-0.5 text-xs sm:text-sm text-white/75">{activePhoto.caption}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activePhoto.projectSlug && (
                  <Link
                    to={`/projetos/${activePhoto.projectSlug}`}
                    onClick={() => setActiveId(null)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <span>Ver Projeto</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <Link
                  to="/orcamento"
                  onClick={() => setActiveId(null)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-brand-blue-hover"
                >
                  <span>Pedir Orçamento</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    content.contacts.whatsappPrimaryHref,
                    `Olá ALMEIDA PLADUR, vi a foto "${activePhoto.title}" no site e gostaria de pedir mais informações.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#15803d] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
