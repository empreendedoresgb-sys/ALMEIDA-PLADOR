import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const Architectural3DScrollLazy = lazy(() =>
  import('./Architectural3DScroll').then((m) => ({ default: m.Architectural3DScroll })),
);

function Section3DSkeleton() {
  return (
    <section
      id="modelo-3d"
      aria-label="A carregar modelo arquitetónico 3D"
      className="relative bg-brand-black text-white py-16 lg:py-0 min-h-[600px] lg:min-h-screen flex items-center"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="h-[340px] sm:h-[420px] lg:h-[500px] w-full rounded-3xl border border-white/10 bg-white/[0.03] flex items-center justify-center">
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-white/55">
                A preparar modelo 3D interativo...
              </span>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-3">
            <div className="h-6 w-48 rounded bg-white/10" />
            <div className="h-10 w-80 rounded bg-white/10" />
            <div className="h-24 w-full rounded-2xl bg-white/[0.04]" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Lazy3DScroll() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || shouldLoad) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={hostRef}>
      {shouldLoad ? (
        <Suspense fallback={<Section3DSkeleton />}>
          <Architectural3DScrollLazy />
        </Suspense>
      ) : (
        <Section3DSkeleton />
      )}
    </div>
  );
}
