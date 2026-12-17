import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Check, Download, Pencil, RotateCcw, Settings, X } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { processUploadedImage } from '../lib/imageUpload';

interface EditableTextProps {
  value: string;
  onSave: (next: string) => void;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3';
  className?: string;
  multiline?: boolean;
  label?: string;
}

export function EditableText({
  value,
  onSave,
  as = 'span',
  className = '',
  multiline = false,
  label,
}: EditableTextProps) {
  const { editMode } = useSiteContent();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const Tag = as;

  if (!editMode) {
    return <Tag className={className}>{value}</Tag>;
  }

  if (editing) {
    const commit = () => {
      const cleaned = draft.trim();
      if (cleaned) onSave(cleaned);
      setEditing(false);
    };
    const cancel = () => {
      setDraft(value);
      setEditing(false);
    };

    return (
      <span
        className="inline-flex flex-col gap-2 rounded-2xl border-2 border-brand-blue bg-white p-2.5 text-brand-black shadow-xl z-30 relative max-w-full"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {label && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-blue">
            {label}
          </span>
        )}
        {multiline ? (
          <textarea
            autoFocus
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') cancel();
            }}
            className="w-full min-w-[240px] sm:min-w-[360px] rounded-xl border border-brand-grey-light px-3 py-2 text-sm font-normal text-brand-black focus:border-brand-blue focus:outline-none"
          />
        ) : (
          <input
            autoFocus
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commit();
              } else if (e.key === 'Escape') {
                cancel();
              }
            }}
            className="w-full min-w-[220px] sm:min-w-[320px] rounded-xl border border-brand-grey-light px-3 py-2 text-sm font-normal text-brand-black focus:border-brand-blue focus:outline-none"
          />
        )}
        <span className="flex items-center gap-2">
          <button
            type="button"
            onClick={commit}
            className="inline-flex items-center gap-1 rounded-full bg-brand-blue px-3 py-1 text-xs font-semibold text-white hover:bg-brand-blue-hover"
          >
            <Check className="h-3 w-3" />
            <span>Guardar</span>
          </button>
          <button
            type="button"
            onClick={cancel}
            className="inline-flex items-center gap-1 rounded-full border border-brand-grey-light px-3 py-1 text-xs font-medium text-brand-black hover:bg-brand-ivory"
          >
            <X className="h-3 w-3" />
            <span>Cancelar</span>
          </button>
        </span>
      </span>
    );
  }

  return (
    <Tag
      role="button"
      tabIndex={0}
      title="Clique para editar este texto"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDraft(value);
        setEditing(true);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setDraft(value);
          setEditing(true);
        }
      }}
      className={`${className} cursor-pointer rounded-lg outline-dashed outline-2 outline-brand-blue/70 outline-offset-4 transition-all hover:outline-brand-blue`}
    >
      {value}{' '}
      <Pencil
        aria-hidden="true"
        className="inline-block h-3.5 w-3.5 text-brand-blue align-middle ml-1"
      />
    </Tag>
  );
}

interface EditableImageProps {
  src: string;
  alt: string;
  onUpload: (dataUrl: string) => void;
  onReset?: () => void;
  isCustom?: boolean;
  className?: string;
  maxWidth?: number;
  allowSvg?: boolean;
  preserveAlpha?: boolean;
  buttonLabel?: string;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  draggable?: boolean;
}

export function EditableImage({
  src,
  alt,
  onUpload,
  onReset,
  isCustom = false,
  className = '',
  maxWidth = 1400,
  allowSvg = false,
  preserveAlpha = false,
  buttonLabel = 'Trocar foto',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  draggable,
}: EditableImageProps) {
  const { editMode } = useSiteContent();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!editMode) {
    return (
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        draggable={draggable}
        className={className}
      />
    );
  }

  const handleChange = async (file: File | undefined) => {
    if (!file) return;
    setErr(null);
    setBusy(true);
    try {
      const dataUrl = await processUploadedImage(file, {
        maxWidth,
        allowSvg,
        preserveAlpha,
      });
      onUpload(dataUrl);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Erro ao carregar imagem.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="relative h-full w-full">
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        draggable={draggable}
        className={className}
      />
      <div
        className="absolute right-3 bottom-3 z-20 flex flex-wrap items-center gap-1.5"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg hover:bg-brand-blue-hover transition-colors"
        >
          <Camera className="h-3.5 w-3.5" />
          <span>{busy ? 'A processar...' : buttonLabel}</span>
        </button>
        {isCustom && onReset && (
          <button
            type="button"
            onClick={onReset}
            title="Repor imagem original"
            aria-label="Repor imagem original"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-brand-black shadow-lg hover:bg-brand-ivory"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {err && (
        <span className="absolute left-3 bottom-3 z-20 rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-medium text-white shadow">
          {err}
        </span>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={allowSvg ? 'image/svg+xml,image/png,image/jpeg,image/webp' : 'image/jpeg,image/png,image/webp'}
        onChange={(e) => void handleChange(e.target.files?.[0])}
        className="hidden"
      />
    </div>
  );
}

export function EditModeBar() {
  const { editMode, setEditMode, exportBackup, lastError, clearError } = useSiteContent();

  if (!editMode) return null;

  const handleDownloadBackup = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `almeida-pladur-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="region"
      aria-label="Barra do modo de edição rápida"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,680px)] rounded-2xl border border-white/20 bg-brand-black/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md"
    >
      {lastError && (
        <div className="mb-2 flex items-center justify-between rounded-xl bg-red-600/90 px-3 py-1.5 text-xs">
          <span>{lastError}</span>
          <button type="button" onClick={clearError} aria-label="Fechar aviso">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-blue animate-pulse" />
          <span className="font-semibold">Modo Edição Ativo</span>
          <span className="hidden sm:inline text-white/70">
            — clique em qualquer texto, logótipo ou foto
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1.5 text-[11px] font-medium hover:bg-white/10"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exportar Backup</span>
          </button>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1.5 text-[11px] font-medium hover:bg-white/10"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Painel Admin</span>
          </Link>
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-blue-hover"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Sair da Edição</span>
          </button>
        </div>
      </div>
    </div>
  );
}
