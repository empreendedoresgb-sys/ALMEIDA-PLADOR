import { useRef, useState } from 'react';
import { Camera, RotateCcw } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { processUploadedImage } from '../lib/imageUpload';

interface BrandLogoProps {
  variant?: 'horizontal' | 'stacked';
  surface?: 'light' | 'dark';
  className?: string;
  heightClass?: string;
  editable?: boolean;
}

/**
 * Preserva integralmente o logótipo oficial ALMEIDA PLADUR (nunca inverte cores nem distorce proporções).
 * Em fundos escuros ou fotografia, envolve o SVG numa cápsula clara nítida para manter contraste fiel.
 */
export function BrandLogo({
  variant = 'horizontal',
  surface = 'light',
  className = '',
  heightClass = 'h-9 sm:h-10',
  editable = false,
}: BrandLogoProps) {
  const { content, editMode, updateOverrides } = useSiteContent();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);

  const src = variant === 'stacked' ? content.logos.stacked : content.logos.horizontal;
  const isCustom =
    variant === 'stacked' ? content.logos.isStackedCustom : content.logos.isHorizontalCustom;

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await processUploadedImage(file, {
        maxWidth: 600,
        allowSvg: true,
        preserveAlpha: true,
      });
      updateOverrides((prev) => ({
        ...prev,
        logos: {
          ...prev.logos,
          [variant]: dataUrl,
        },
      }));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleReset = () => {
    updateOverrides((prev) => ({
      ...prev,
      logos: {
        ...prev.logos,
        [variant]: undefined,
      },
    }));
  };

  const imgEl = (
    <img
      src={src}
      alt={`${content.brand.name} — ${content.brand.signature}`}
      className={`${heightClass} w-auto object-contain select-none ${surface === 'dark' ? '' : className}`}
      draggable={false}
    />
  );

  const wrapped =
    surface === 'dark' ? (
      <span
        className={`inline-flex items-center rounded-xl bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur-md transition-shadow ${className}`}
      >
        {imgEl}
      </span>
    ) : (
      <span className="inline-flex items-center transition-colors dark:rounded-xl dark:bg-white/95 dark:px-3 dark:py-1.5 dark:shadow-sm">
        {imgEl}
      </span>
    );

  if (!editMode || !editable) {
    return wrapped;
  }

  return (
    <span className="relative inline-flex items-center gap-1.5">
      {wrapped}
      <button
        type="button"
        disabled={busy}
        title="Trocar logótipo"
        aria-label="Trocar logótipo"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          inputRef.current?.click();
        }}
        className="inline-flex items-center gap-1 rounded-full bg-brand-blue px-2 py-1 text-[10px] font-semibold text-white shadow hover:bg-brand-blue-hover"
      >
        <Camera className="h-3 w-3" />
        <span className="hidden sm:inline">{busy ? '...' : 'Logo'}</span>
      </button>
      {isCustom && (
        <button
          type="button"
          title="Restaurar logótipo original"
          aria-label="Restaurar logótipo original"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleReset();
          }}
          className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-brand-black border border-brand-grey-light shadow hover:bg-brand-ivory"
        >
          <RotateCcw className="h-3 w-3" />
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/svg+xml,image/png,image/jpeg,image/webp"
        onChange={(e) => void handleUpload(e.target.files?.[0])}
        className="hidden"
      />
    </span>
  );
}
