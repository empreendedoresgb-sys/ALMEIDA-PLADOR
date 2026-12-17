import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Film } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface VideoChapter {
  label: string;
  title: string;
  caption: string;
  fallbackImage: string;
}

const CHAPTERS: VideoChapter[] = [
  {
    label: '01 · Concepção Interior',
    title: 'Amplitude luminosa e linhas depuradas',
    caption: 'Reorganização do espaço com tetos contínuos e controlo preciso da luz natural.',
    fallbackImage: '/media/hero-living.jpg',
  },
  {
    label: '02 · Tetos Rebaixados',
    title: 'Sancas LED integradas sem arestas visíveis',
    caption: 'Perfis nivelados a laser e barramento de alta definição para luz indireta uniforme.',
    fallbackImage: '/media/service-tetos.jpg',
  },
  {
    label: '03 · Divisórias & Nichos',
    title: 'Funcionalidade à medida de cada divisão',
    caption: 'Nichos retroiluminados e paredes em pladur com isolamento térmico e acústico.',
    fallbackImage: '/media/service-divisorias.jpg',
  },
  {
    label: '04 · Acabamento Final',
    title: 'A arte de saber viver em cada detalhe',
    caption: 'Ambientes saudáveis, acolhedores e preparados para valorizar o seu imóvel.',
    fallbackImage: '/media/service-decoracao.jpg',
  },
];

export function ScrollVideoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const targetProgressRef = useRef(0);
  const currentTimeRef = useRef(0);
  const isSeekingRef = useRef(false);
  const isVisibleRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [manualStep, setManualStep] = useState(0);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const useFallbackMode = reducedMotion || videoFailed;

  // Pause and track visibility + near-viewport preloading via IntersectionObserver
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          setNearViewport(true);
        } else if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      },
      { threshold: 0.05 },
    );
    const preloadIo = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          preloadIo.disconnect();
        }
      },
      { rootMargin: '600px' },
    );
    io.observe(el);
    preloadIo.observe(el);
    return () => {
      io.disconnect();
      preloadIo.disconnect();
    };
  }, []);

  // ScrollTrigger + requestAnimationFrame scrubbing with seeking/seeked gating
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || useFallbackMode) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=1500',
          pin: true,
          scrub: 0.5,
          onUpdate: (self) => {
            targetProgressRef.current = self.progress;
            setProgress(self.progress);
          },
        });
      });

      mm.add('(max-width: 1023px)', () => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top 80%',
          end: 'bottom 20%',
          scrub: 0.4,
          onUpdate: (self) => {
            targetProgressRef.current = self.progress;
            setProgress(self.progress);
          },
        });
      });
    }, section);

    const video = videoRef.current;
    const onSeeking = () => {
      isSeekingRef.current = true;
    };
    const onSeeked = () => {
      isSeekingRef.current = false;
    };
    video?.addEventListener('seeking', onSeeking);
    video?.addEventListener('seeked', onSeeked);

    let rafId = 0;
    const tick = () => {
      const vid = videoRef.current;
      if (vid && isVisibleRef.current && vid.readyState >= 1 && Number.isFinite(vid.duration) && vid.duration > 0) {
        const clampedTarget = Math.max(0, Math.min(vid.duration, targetProgressRef.current * vid.duration));
        currentTimeRef.current += (clampedTarget - currentTimeRef.current) * 0.18;
        const nextTime = Math.max(0, Math.min(vid.duration - 0.02, currentTimeRef.current));
        if (!isSeekingRef.current && Math.abs(vid.currentTime - nextTime) > 0.04) {
          vid.currentTime = nextTime;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      video?.removeEventListener('seeking', onSeeking);
      video?.removeEventListener('seeked', onSeeked);
      ctx.revert();
    };
  }, [useFallbackMode]);

  const activeIdx = useFallbackMode
    ? manualStep
    : Math.min(CHAPTERS.length - 1, Math.floor(progress * CHAPTERS.length * 0.999));
  const chapter = CHAPTERS[activeIdx];

  return (
    <section
      ref={sectionRef}
      aria-label="Narrativa em vídeo controlada pelo scroll"
      className="relative bg-brand-ivory py-16 lg:py-0 lg:min-h-screen flex items-center"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">
              <Film className="h-3.5 w-3.5" />
              <span>Experiência Cinematográfica · Controlo por Scroll</span>
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-brand-black">
              Arquitetura de interiores em movimento.
            </h2>
          </div>
          <p className="text-xs font-medium text-brand-grey-muted">
            Visualização ilustrativa de ambientes transformados · Avance ou recue no scroll
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-brand-grey-light bg-brand-black shadow-2xl aspect-[16/9] max-h-[72vh] w-full">
          {!useFallbackMode ? (
            <video
              ref={videoRef}
              src="/media/almeida-showcase.mp4"
              poster="/media/almeida-showcase-poster.jpg"
              muted
              playsInline
              preload={nearViewport ? 'auto' : 'metadata'}
              onError={() => setVideoFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={chapter.fallbackImage}
              alt={chapter.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-opacity duration-500"
            />
          )}

          {/* Subtle gradient scrim for crisp caption contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
          />

          {/* Synchronized caption overlay */}
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10 text-white">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-xl">
                <span className="inline-block rounded-full bg-brand-blue px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                  {chapter.label}
                </span>
                <h3 className="mt-2.5 font-display text-2xl sm:text-3xl font-semibold">
                  {chapter.title}
                </h3>
                <p className="mt-1.5 text-sm text-white/85">{chapter.caption}</p>
              </div>

              {useFallbackMode ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setManualStep((s) => (s - 1 + CHAPTERS.length) % CHAPTERS.length)}
                    aria-label="Cena anterior"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white hover:bg-brand-blue"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualStep((s) => (s + 1) % CHAPTERS.length)}
                    aria-label="Próxima cena"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white hover:bg-brand-blue"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="w-full sm:w-48">
                  <div className="mb-1.5 flex justify-between text-[11px] font-mono text-white/75">
                    <span>SEQUÊNCIA</span>
                    <span>{Math.round(progress * 100)}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                    <div
                      className="h-full rounded-full bg-brand-blue transition-[width] duration-75"
                      style={{ width: `${Math.round(progress * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
