import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileImage, Info, MessageCircle, Send, Trash2, Upload } from 'lucide-react';
import { SERVICES } from '../data/services';
import { CONTACTS, PROPERTY_TYPES, TIMELINE_OPTIONS } from '../data/site';
import { MAX_UPLOAD_FILES, quoteRequestSchema, validateUploadFile } from '../lib/validation';
import { checkRateLimit, createQuote, type QuoteRecord } from '../services/repository';
import { usePageMeta } from '../lib/usePageMeta';

interface UploadPreview {
  name: string;
  sizeLabel: string;
  previewUrl: string;
}

export function QuotePage() {
  usePageMeta(
    'Pedir Orçamento — ALMEIDA PLADUR',
    'Solicite um orçamento personalizado de pladur, tetos falsos, isolamento térmico e acústico ou remodelação no Porto e Região Norte.',
  );

  const [searchParams] = useSearchParams();
  const initialService = useMemo(() => {
    const q = searchParams.get('servico');
    return SERVICES.some((s) => s.title === q) && q ? q : SERVICES[0].title;
  }, [searchParams]);

  const initialProperty = useMemo(() => {
    const q = searchParams.get('imovel');
    return (PROPERTY_TYPES as readonly string[]).includes(q ?? '') && q ? q : PROPERTY_TYPES[0];
  }, [searchParams]);

  const initialTimeline = useMemo(() => {
    const q = searchParams.get('prazo');
    return (TIMELINE_OPTIONS as readonly string[]).includes(q ?? '') && q ? q : TIMELINE_OPTIONS[1];
  }, [searchParams]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState(searchParams.get('localizacao') ?? '');
  const [propertyType, setPropertyType] = useState(initialProperty);
  const [service, setService] = useState(initialService);
  const [areaM2, setAreaM2] = useState(searchParams.get('area') ?? '');
  const [description, setDescription] = useState('');
  const [indicativeBudget, setIndicativeBudget] = useState('');
  const [desiredTimeline, setDesiredTimeline] = useState<string>(initialTimeline);
  const [gdprConsent, setGdprConsent] = useState(false);
  const [website, setWebsite] = useState(''); // Honeypot

  const [uploads, setUploads] = useState<UploadPreview[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedQuote, setSubmittedQuote] = useState<QuoteRecord | null>(null);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    setUploadError(null);

    const incoming = Array.from(fileList);
    if (uploads.length + incoming.length > MAX_UPLOAD_FILES) {
      setUploadError(`Pode anexar no máximo ${MAX_UPLOAD_FILES} fotografias do espaço.`);
      return;
    }

    const accepted: UploadPreview[] = [];
    for (const file of incoming) {
      const check = validateUploadFile(file);
      if (!check.valid) {
        setUploadError(check.reason);
        return;
      }
      accepted.push({
        name: file.name,
        sizeLabel: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        previewUrl: URL.createObjectURL(file),
      });
    }
    setUploads((prev) => [...prev, ...accepted]);
  };

  const removeUpload = (idx: number) => {
    setUploads((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitError(null);

    const parsedArea = areaM2.trim() === '' ? undefined : Number(areaM2);
    const parsed = quoteRequestSchema.safeParse({
      name,
      email,
      phone,
      location,
      propertyType,
      service,
      areaM2: parsedArea,
      description,
      indicativeBudget,
      desiredTimeline,
      gdprConsent,
      website,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? 'form');
        if (!next[key]) next[key] = issue.message;
      });
      setErrors(next);
      return;
    }

    if (!checkRateLimit('quote', 20000)) {
      setSubmitError('Aguarde alguns segundos antes de submeter outro pedido.');
      return;
    }

    setSubmitting(true);
    try {
      const record = await createQuote(
        parsed.data,
        uploads.map((u) => u.name),
      );
      setSubmittedQuote(record);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Não foi possível registar o pedido de orçamento.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedQuote) {
    const waText = encodeURIComponent(
      `Olá ALMEIDA PLADUR! Submeti o pedido ${submittedQuote.referenceCode} (${submittedQuote.service}, ${submittedQuote.propertyType} em ${submittedQuote.location}).`,
    );
    return (
      <div className="pt-32 pb-24 px-4">
        <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-[#151a22] p-8 sm:p-12 shadow-xl space-y-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <div className="space-y-2">
            <span className="inline-block rounded-full bg-brand-blue-tint px-3.5 py-1 text-xs font-mono font-semibold text-brand-blue">
              Referência: {submittedQuote.referenceCode}
            </span>
            <h1 className="font-display text-3xl font-semibold text-brand-black">
              Pedido de orçamento registado
            </h1>
            <p className="text-sm leading-relaxed text-brand-grey-muted">
              Obrigado, <strong>{submittedQuote.name}</strong>. O seu pedido para{' '}
              <strong>{submittedQuote.service}</strong> em{' '}
              <strong>{submittedQuote.location}</strong> encontra-se no estado{' '}
              <span className="font-semibold text-brand-black">“{submittedQuote.status}”</span>.
            </p>
          </div>

          <div className="rounded-2xl bg-brand-ivory p-5 text-left text-xs text-brand-grey-muted space-y-1.5">
            <p>
              <strong className="text-brand-black">Próximos passos:</strong> A nossa equipa técnica
              analisa o pedido, entra em contacto consigo para agendar visita ao local (quando
              aplicável) e elabora um orçamento escrito personalizado — sem preços automáticos.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={`${CONTACTS.whatsappPrimaryHref}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#15803d] px-6 py-3 text-sm font-semibold text-white hover:opacity-95"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Enviar referência por WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmittedQuote(null);
                setDescription('');
                setUploads([]);
                setGdprConsent(false);
              }}
              className="rounded-full border border-brand-black px-6 py-3 text-sm font-semibold text-brand-black hover:bg-[#171717] hover:text-white dark:hover:bg-brand-blue transition-colors"
            >
              Submeter novo pedido
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14 space-y-10">
        <header className="max-w-3xl space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            Sistema de Pedidos de Orçamento
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-brand-black">
            Solicite uma avaliação técnica e orçamento personalizado.
          </h1>
          <p className="text-base leading-relaxed text-brand-grey-muted">
            Preencha os dados do espaço. Não emitimos valores automáticos genéricos — cada proposta
            é preparada após análise rigorosa dos requisitos técnicos da sua obra.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-8 rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 sm:p-10 shadow-sm space-y-6"
          >
            {/* Honeypot */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="q-name" className="block text-xs font-semibold text-brand-black mb-1.5">
                  Nome completo *
                </label>
                <input
                  id="q-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: João Silva"
                  className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
                />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="q-email" className="block text-xs font-semibold text-brand-black mb-1.5">
                  Email *
                </label>
                <input
                  id="q-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@exemplo.pt"
                  className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="q-phone" className="block text-xs font-semibold text-brand-black mb-1.5">
                  Telefone / WhatsApp *
                </label>
                <input
                  id="q-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+351 9XX XXX XXX"
                  className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="q-loc" className="block text-xs font-semibold text-brand-black mb-1.5">
                  Localização da obra *
                </label>
                <input
                  id="q-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ex.: Porto, Matosinhos, Braga..."
                  className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
                />
                {errors.location && <p className="mt-1 text-xs text-red-600">{errors.location}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label htmlFor="q-prop" className="block text-xs font-semibold text-brand-black mb-1.5">
                  Tipo de imóvel *
                </label>
                <select
                  id="q-prop"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-3.5 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
                >
                  {PROPERTY_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="q-srv" className="block text-xs font-semibold text-brand-black mb-1.5">
                  Serviço pretendido *
                </label>
                <select
                  id="q-srv"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-3.5 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
                >
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="q-area" className="block text-xs font-semibold text-brand-black mb-1.5">
                  Área aproximada (m²)
                </label>
                <input
                  id="q-area"
                  type="number"
                  min={1}
                  step="any"
                  value={areaM2}
                  onChange={(e) => setAreaM2(e.target.value)}
                  placeholder="Ex.: 85"
                  className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
                />
                {errors.areaM2 && <p className="mt-1 text-xs text-red-600">{errors.areaM2}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="q-budget" className="block text-xs font-semibold text-brand-black mb-1.5">
                  Orçamento indicativo (opcional)
                </label>
                <input
                  id="q-budget"
                  type="text"
                  value={indicativeBudget}
                  onChange={(e) => setIndicativeBudget(e.target.value)}
                  placeholder="Ex.: A definir após visita técnica"
                  className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="q-time" className="block text-xs font-semibold text-brand-black mb-1.5">
                  Prazo pretendido
                </label>
                <select
                  id="q-time"
                  value={desiredTimeline}
                  onChange={(e) => setDesiredTimeline(e.target.value)}
                  className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-3.5 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
                >
                  {TIMELINE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="q-desc" className="block text-xs font-semibold text-brand-black mb-1.5">
                Descrição dos trabalhos pretendidos *
              </label>
              <textarea
                id="q-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva divisões, tetos falsos, necessidade de isolamento térmico/acústico, sancas LED ou estado atual do espaço..."
                className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-600">{errors.description}</p>
              )}
            </div>

            {/* Secure Photo Upload */}
            <div className="space-y-3">
              <span className="block text-xs font-semibold text-brand-black">
                Fotografias do espaço (opcional · máx. {MAX_UPLOAD_FILES} imagens JPEG/PNG/WebP até 5 MB)
              </span>
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-grey-light bg-brand-ivory/40 px-6 py-6 text-center cursor-pointer hover:border-brand-blue transition-colors">
                <Upload className="h-6 w-6 text-brand-blue mb-2" />
                <span className="text-xs font-semibold text-brand-black">
                  Clique para selecionar fotografias do local
                </span>
                <span className="text-[11px] text-brand-grey-muted mt-1">
                  Ajuda a preparar a primeira análise técnica antes da visita
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFiles(e.target.files)}
                  className="hidden"
                />
              </label>

              {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

              {uploads.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {uploads.map((u, idx) => (
                    <div
                      key={`${u.name}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-brand-grey-light bg-brand-ivory/60 p-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileImage className="h-4 w-4 text-brand-blue shrink-0" />
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-medium text-brand-black">
                            {u.name}
                          </p>
                          <p className="text-[10px] text-brand-grey-muted">{u.sizeLabel}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeUpload(idx)}
                        aria-label={`Remover ${u.name}`}
                        className="p-1 text-brand-grey hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label className="flex items-start gap-2.5 text-xs text-brand-grey-muted cursor-pointer">
              <input
                type="checkbox"
                checked={gdprConsent}
                onChange={(e) => setGdprConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-brand-grey-light accent-brand-blue"
              />
              <span>
                Li e aceito a{' '}
                <Link to="/politica-de-privacidade" className="font-semibold text-brand-blue underline">
                  Política de Privacidade
                </Link>{' '}
                e autorizo o tratamento dos dados fornecidos para análise e apresentação de orçamento.
              </span>
            </label>
            {errors.gdprConsent && <p className="text-xs text-red-600">{errors.gdprConsent}</p>}
            {submitError && <p className="text-xs text-red-600">{submitError}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2.5 rounded-full bg-brand-blue px-8 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-brand-blue-hover transition-colors disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? 'A registar pedido...' : 'Submeter Pedido de Orçamento'}</span>
            </button>
          </form>

          {/* Info side card */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-7 space-y-4">
              <div className="flex items-center gap-2.5 text-brand-blue">
                <Info className="h-5 w-5" />
                <h2 className="font-display text-lg font-semibold text-brand-black">
                  Como funciona o orçamento?
                </h2>
              </div>
              <ol className="space-y-3 text-xs leading-relaxed text-brand-grey-muted list-decimal list-inside">
                <li>Submete os dados do espaço através deste formulário.</li>
                <li>O pedido entra imediatamente em análise pela equipa técnica.</li>
                <li>Agendamos contacto ou visita presencial para medição exata.</li>
                <li>Recebe uma proposta escrita clara e discriminada, sem compromisso.</li>
              </ol>
            </div>

            <div className="rounded-3xl bg-[#171717] text-white p-7 space-y-3">
              <h3 className="font-display text-lg font-semibold">Prefere contacto imediato?</h3>
              <p className="text-xs leading-relaxed text-white/75">
                Ligue ou envie fotografias diretamente pelo WhatsApp para {CONTACTS.phonePrimary}.
              </p>
              <a
                href={CONTACTS.whatsappPrimaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-blue-hover"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Abrir WhatsApp</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
