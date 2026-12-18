import { useRef, useState } from 'react';
import { Camera, MoveHorizontal } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { processUploadedImage } from '../lib/imageUpload';

export function BeforeAfterSlider() {
  const { content, editMode, updateOverrides } = useSiteContent();
  const [selectedPairIdx, setSelectedPairIdx] = useState(0);
  const [position, setPosition] = useState(52);
  const beforeInputRef = useRef<HTMLInputElement | null>(null);
  const afterInputRef = useRef<HTMLInputElement | null>(null);

  const pairs = content.beforeAfter;
  const pair = pairs[selectedPairIdx] ?? pairs[0];

  const handleSwap = async (side: 'beforeImage' | 'afterImage', file: File | undefined) => {
    if (!file || !pair) return;
    const dataUrl = await processUploadedImage(file, { maxWidth: 1200 });
    updateOverrides((prev) => ({
      ...prev,
      beforeAfterOverrides: {
        ...prev.beforeAfterOverrides,
        [pair.id]: {
          ...(prev.beforeAfterOverrides?.[pair.id] ?? {}),
          [side]: dataUrl,
        },
      },
    }));
  };

  if (!pair) return null;

  return (
    <div className="space-y-6">
      {/* Pair selector tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {pairs.map((item, idx) => {
            const active = idx === selectedPairIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedPairIdx(idx);
                  setPosition(52);
                }}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#171717] dark:bg-brand-blue text-white shadow-sm'
                    : 'bg-white dark:bg-[#151a22] text-brand-black border border-brand-grey-light hover:border-brand-blue'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>

        {editMode && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => beforeInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-blue"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Trocar Antes</span>
            </button>
            <button
              type="button"
              onClick={() => afterInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-blue-hover"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Trocar Depois</span>
            </button>
            <input
              ref={beforeInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleSwap('beforeImage', e.target.files?.[0])}
              className="hidden"
            />
            <input
              ref={afterInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleSwap('afterImage', e.target.files?.[0])}
              className="hidden"
            />
          </div>
        )}
      </div>

      {/* Interactive split slider */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-brand-grey-light bg-brand-grey-light select-none shadow-lg">
            {/* After image (full background) */}
            <img
              src={pair.afterImage}
              alt={`Depois — ${pair.title}`}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              draggable={false}
            />

            {/* Before image (clipped left side) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <img
                src={pair.beforeImage}
                alt={`Antes — ${pair.title}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
                draggable={false}
              />
            </div>

            {/* Labels */}
            <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-[#171717]/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
              Antes
            </span>
            <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-brand-blue/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
              Depois
            </span>

            {/* Vertical divider & handle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.45)]"
              style={{ left: `${position}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-brand-blue text-white shadow-xl">
                <MoveHorizontal className="h-5 w-5" />
              </div>
            </div>

            {/* Accessible full-area range slider overlay */}
            <input
              type="range"
              min={5}
              max={95}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              aria-label={`Comparar Antes e Depois: ${pair.title}`}
              className="absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
        </div>

        {/* Info column */}
        <div className="lg:col-span-4 space-y-4">
          <span className="inline-block rounded-full bg-brand-blue-tint px-3 py-1 text-xs font-semibold text-brand-blue">
            {pair.kindLabel}
          </span>
          <h3 className="font-display text-2xl font-semibold text-brand-black">
            {pair.title}
          </h3>
          <p className="text-sm font-medium text-brand-grey-muted">{pair.subtitle}</p>
          <p className="text-sm leading-relaxed text-brand-grey">{pair.notes}</p>
          <div className="pt-2">
            <label htmlFor="ba-range" className="block text-xs font-medium text-brand-grey-muted mb-1.5">
              Posição do comparador ({position}%)
            </label>
            <input
              id="ba-range"
              name="ba-range"
              type="range"
              min={5}
              max={95}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              className="w-full accent-brand-blue"
              aria-label="Ajustar divisão Antes e Depois"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
