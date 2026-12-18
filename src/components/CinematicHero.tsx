import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, Camera, ChevronDown, Layers, MapPin, Minus, Plus, Ruler } from 'lucide-react';
import { PROPERTY_TYPES } from '../data/site';
import { useSiteContent } from '../context/SiteContentContext';
import { EditableText } from './Editable';
import { processUploadedImage } from '../lib/imageUpload';

export function CinematicHero() {
  const navigate = useNavigate();
  const { content, editMode, updateOverrides } = useSiteContent();
  const slides = content.heroSlides;

  const [active, setActive] = useState(0);
  const [prevIdx, setPrevIdx] = useState<number | null>(null);
  const [capShow, setCapShow] = useState(true);
  const [entered, setEntered] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const timerRef = useRef<number | null>(null);
  const slideImgInputRef = useRef<HTMLInputElement | null>(null);

  // Quick-Quote Pill Bar state (adapted from reference search bar)
  const [selectedService, setSelectedService] = useState<string>(content.services[0]?.title ?? '');
  const [selectedProperty, setSelectedProperty] = useState<string>(PROPERTY_TYPES[0]);
  const [locationText, setLocationText] = useState(content.brand.location);
  const [areaM2, setAreaM2] = useState(65);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    const t = window.setTimeout(() => setEntered(true), 80);
    return () => {
      mq.removeEventListener('change', onChange);
      window.clearTimeout(t);
    };
  }, []);

  const switchSlide = (next: number) => {
    if (next === active) return;
    setCapShow(false);
    setPrevIdx(active);
    setActive(next);
    window.setTimeout(() => setCapShow(true), 220);
  };

  useEffect(() => {
    if (reducedMotion || editMode) return;
    timerRef.current = window.setInterval(() => {
      setCapShow(false);
      setPrevIdx(active);
      setActive((cur) => (cur + 1) % slides.length);
      window.setTimeout(() => setCapShow(true), 240);
    }, 6200);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [active, reducedMotion, editMode, slides.length]);

  const currentSlide = slides[active] ?? slides[0];

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      servico: selectedService,
      imovel: selectedProperty,
      localizacao: locationText.trim() || 'Porto',
      area: String(areaM2),
    });
    navigate(`/orcamento?${params.toString()}`);
  };

  const handleSlidePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    const dataUrl = await processUploadedImage(file, { maxWidth: 1600 });
    updateOverrides((prev) => ({
      ...prev,
      heroSlides: {
        ...prev.heroSlides,
        [active]: {
          ...(prev.heroSlides?.[active] ?? {}),
          image: dataUrl,
        },
      },
    }));
  };

  const orbitalPositions = useMemo(() => {
    return slides.map((_, idx) => ({ isActive: idx === active }));
  }, [active, slides]);

  return (
    <section
      aria-label="Apresentação principal ALMEIDA PLADUR"
      onPointerMove={(e) => {
        if (reducedMotion || editMode) return;
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        setPointer({ x, y });
      }}
      className="relative min-h-[700px] h-[100svh] max-h-[1040px] w-full overflow-hidden bg-[#171717] text-white"
    >
      {/* Background slides with subtle architectural tint & parallax */}
      {slides.map((slide, idx) => {
        const isCurrent = idx === active;
        const isPrev = idx === prevIdx;
        return (
          <div
            key={slide.id}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isCurrent ? 'z-[2] opacity-100' : isPrev ? 'z-[1] opacity-0' : 'z-0 opacity-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.captionTitle}
              fetchPriority={idx === 0 ? 'high' : undefined}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding={idx === 0 ? 'sync' : 'async'}
              className="h-full w-full object-cover transition-transform duration-[1400ms] ease-out"
              style={{
                transform: reducedMotion
                  ? 'scale(1.02)'
                  : `scale(${isCurrent ? 1.05 : 1.1}) translate(${pointer.x * -0.7}%, ${pointer.y * -0.5}%)`,
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(23,23,23,0.68) 0%, rgba(23,23,23,0.34) 44%, rgba(23,23,23,0.65) 100%)',
              }}
            />
          </div>
        );
      })}

      {/* Bottom seamless blend into section background (Ivory in Light / #0d1117 in Dark) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-40 bg-gradient-to-t from-brand-ivory via-brand-ivory/85 to-transparent"
      />

      {/* Main Content Grid */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-4 pt-24 pb-24 sm:px-8 sm:pt-28 lg:px-14 lg:pb-28">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left editorial headline & CTAs */}
          <div className="lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-black/35 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white/90 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-brand-blue" />
                <EditableText
                  value={content.copy.heroBadge}
                  onSave={(next) =>
                    updateOverrides((prev) => ({ ...prev, copy: { ...prev.copy, heroBadge: next } }))
                  }
                  label="Etiqueta superior do Hero"
                />
              </div>

              {editMode && (
                <>
                  <button
                    type="button"
                    onClick={() => slideImgInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-3.5 py-1.5 text-[11px] font-semibold text-white shadow hover:bg-brand-blue-hover"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Trocar fundo (Slide {active + 1})</span>
                  </button>
                  <input
                    ref={slideImgInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleSlidePhotoUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                </>
              )}
            </div>

            {editMode ? (
              <div className="space-y-2">
                <EditableText
                  as="h1"
                  label={`Título principal (Slide ${active + 1})`}
                  value={currentSlide.headlineLines.join(' ')}
                  onSave={(next) => {
                    const words = next.trim().split(/\s+/);
                    const mid = Math.ceil(words.length / 2);
                    const lines = words.length > 1 ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')] : [next];
                    updateOverrides((prev) => ({
                      ...prev,
                      heroSlides: {
                        ...prev.heroSlides,
                        [active]: { ...(prev.heroSlides?.[active] ?? {}), headlineLines: lines },
                      },
                    }));
                  }}
                  className="font-display font-bold uppercase tracking-[-0.02em] leading-[0.95] text-white text-[clamp(2.2rem,5.4vw,4.8rem)]"
                />
              </div>
            ) : (
              <h1 className="font-display font-bold uppercase tracking-[-0.02em] leading-[0.92] text-[clamp(2.45rem,6.8vw,6.1rem)]">
                {currentSlide.headlineLines.map((line, lIdx) => (
                  <span key={`${active}-${lIdx}`} className="block overflow-hidden pb-1">
                    <span
                      className="hero-headline-mask inline-block transition-transform duration-1000 ease-out"
                      style={{
                        transform: entered ? 'translateY(0)' : 'translateY(105%)',
                        transitionDelay: `${lIdx * 110}ms`,
                      }}
                    >
                      {line}
                    </span>
                  </span>
                ))}
              </h1>
            )}

            <div className="mt-4 max-w-xl">
              <EditableText
                as="p"
                multiline
                label={`Subtítulo (Slide ${active + 1})`}
                value={currentSlide.subtitle}
                onSave={(next) =>
                  updateOverrides((prev) => ({
                    ...prev,
                    heroSlides: {
                      ...prev.heroSlides,
                      [active]: { ...(prev.heroSlides?.[active] ?? {}), subtitle: next },
                    },
                  }))
                }
                className="text-sm sm:text-base lg:text-lg font-normal leading-relaxed text-white/90"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Link
                to="/orcamento"
                className="inline-flex items-center gap-2.5 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:bg-brand-blue-hover hover:-translate-y-0.5"
              >
                <span>{content.copy.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/projetos"
                className="inline-flex items-center gap-2 rounded-full border border-white/45 bg-black/30 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-brand-black"
              >
                <span>{content.copy.heroSecondaryCta}</span>
              </Link>
            </div>
          </div>

          {/* Right Orbital Circular Thumbnail Rail (Reference signature, desktop/tablet md+) */}
          <div className="hidden md:flex lg:col-span-4 items-center justify-end gap-5">
            {/* Caption + vertical brand bar */}
            <div className="flex items-start gap-3.5 text-right max-w-[230px]">
              <div className={`orbital-cap-tx ${capShow ? 'show' : ''}`}>
                <h2 className="font-display text-lg lg:text-xl font-normal leading-snug text-white drop-shadow">
                  {currentSlide.captionTitle}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-white/80">
                  {currentSlide.captionDesc}
                </p>
              </div>
              <span className="mt-1 h-16 w-[3px] shrink-0 rounded-full bg-brand-blue shadow-[0_0_16px_rgba(8,125,184,0.8)]" />
            </div>

            {/* Connector + concentric orbital rings + 3 circular thumbnails */}
            <div className="relative flex flex-col items-center gap-3.5 py-4 pr-2">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-[-58px] top-1/2 -translate-y-1/2 h-[220px] w-[220px] rounded-full border border-white/30"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-[-102px] top-1/2 -translate-y-1/2 h-[310px] w-[310px] rounded-full border border-white/20"
              />

              {slides.map((slide, idx) => {
                const { isActive } = orbitalPositions[idx];
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => switchSlide(idx)}
                    aria-label={`Ver destaque: ${slide.thumbLabel}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative rounded-full border-[3px] transition-all duration-500 ease-out overflow-hidden shadow-xl focus:outline-none focus:ring-2 focus:ring-brand-blue ${
                      isActive
                        ? 'h-24 w-24 lg:h-28 lg:w-28 border-white scale-105 ring-4 ring-white/25'
                        : 'h-12 w-12 lg:h-14 lg:w-14 border-white/75 opacity-80 hover:opacity-100 hover:scale-105'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.thumbLabel}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile compact slide selector */}
        <div className="flex md:hidden items-center gap-2 my-2">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => switchSlide(idx)}
              aria-label={slide.thumbLabel}
              className={`h-2 rounded-full transition-all ${
                idx === active ? 'w-8 bg-brand-blue' : 'w-2 bg-white/50'
              }`}
            />
          ))}
        </div>

        {/* Floating Quick-Quote Pill Bar (Adapted from Reference Search Pill) */}
        <form
          onSubmit={handleQuickSubmit}
          aria-label="Simulador rápido de pedido de orçamento"
          className="relative z-20 mx-auto w-full max-w-[980px] rounded-[24px] border border-white/80 dark:border-white/15 bg-white/95 dark:bg-[#151a22]/95 p-2.5 text-brand-black shadow-[0_20px_55px_rgba(23,23,23,0.22)] backdrop-blur-md"
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_0.95fr_auto] items-center">
            {/* Field 1: Serviço */}
            <label className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 transition-colors hover:bg-brand-ivory cursor-pointer">
              <Layers className="h-4 w-4 shrink-0 text-brand-blue" />
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium uppercase tracking-wider text-brand-grey-muted">
                  Especialidade
                </span>
                <div className="relative flex items-center">
                  <select
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    aria-label="Selecionar especialidade"
                    className="w-full appearance-none bg-transparent pr-5 text-sm font-semibold text-brand-black focus:outline-none cursor-pointer truncate"
                  >
                    {content.services.map((srv) => (
                      <option key={srv.id} value={srv.title}>
                        {srv.title}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-brand-grey" />
                </div>
              </span>
            </label>

            {/* Field 2: Tipo de Imóvel */}
            <label className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 transition-colors hover:bg-brand-ivory cursor-pointer">
              <Building2 className="h-4 w-4 shrink-0 text-brand-blue" />
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium uppercase tracking-wider text-brand-grey-muted">
                  Tipo de Imóvel
                </span>
                <div className="relative flex items-center">
                  <select
                    value={selectedProperty}
                    onChange={(e) => setSelectedProperty(e.target.value)}
                    aria-label="Selecionar tipo de imóvel"
                    className="w-full appearance-none bg-transparent pr-5 text-sm font-semibold text-brand-black focus:outline-none cursor-pointer truncate"
                  >
                    {PROPERTY_TYPES.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-brand-grey" />
                </div>
              </span>
            </label>

            {/* Field 3: Localização */}
            <label className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 transition-colors hover:bg-brand-ivory">
              <MapPin className="h-4 w-4 shrink-0 text-brand-blue" />
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium uppercase tracking-wider text-brand-grey-muted">
                  Localização
                </span>
                <input
                  type="text"
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  placeholder="Ex.: Porto, Braga"
                  aria-label="Localização da obra"
                  className="w-full bg-transparent text-sm font-semibold text-brand-black placeholder:text-brand-grey focus:outline-none"
                />
              </span>
            </label>

            {/* Field 4: Área aproximada */}
            <div className="flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2 hover:bg-brand-ivory">
              <div className="flex items-center gap-2.5">
                <Ruler className="h-4 w-4 shrink-0 text-brand-blue" />
                <div>
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-brand-grey-muted">
                    Área estimada
                  </span>
                  <span className="text-sm font-semibold text-brand-black">{areaM2} m²</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAreaM2((v) => Math.max(5, v - 10))}
                  aria-label="Diminuir área"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-brand-grey-light text-brand-black hover:border-brand-blue"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setAreaM2((v) => Math.min(2000, v + 10))}
                  aria-label="Aumentar área"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-brand-grey-light text-brand-black hover:border-brand-blue"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Submit Pill Button */}
            <button
              type="submit"
              aria-label="Avançar para pedido de orçamento"
              className="flex h-12 w-full lg:w-12 items-center justify-center gap-2 rounded-2xl bg-[#171717] dark:bg-brand-blue text-white transition-all duration-300 hover:bg-brand-blue dark:hover:bg-brand-blue-hover hover:scale-[1.03]"
            >
              <span className="text-xs font-semibold uppercase tracking-wider lg:hidden">Avançar para Orçamento</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
