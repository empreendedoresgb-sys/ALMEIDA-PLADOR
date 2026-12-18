import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  PlusCircle,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  buildInboundBioUrl,
  exportLeadsToCsv,
  LEAD_SOURCES,
  type LeadSource,
} from '../lib/attribution';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  QUOTE_STATUSES,
  type QuoteStatus,
} from '../data/site';
import { SERVICES } from '../data/services';
import {
  clearCrmSyncLogs,
  getCrmSyncLogs,
  type CrmSyncLogEntry,
} from '../services/crmAdapter';
import {
  createSocialLead,
  updateQuoteStatus,
  type QuoteRecord,
} from '../services/repository';

const SOCIAL_CAMPAIGN_SOURCES: Array<Exclude<LeadSource, 'Direto'>> = [
  'Instagram',
  'Facebook',
  'TikTok',
  'LinkedIn',
  'WhatsApp',
];

function getSyncBadgeClass(status: CrmSyncLogEntry['status']): string {
  switch (status) {
    case 'synced':
      return 'bg-emerald-100 text-emerald-800';
    case 'failed':
      return 'bg-red-100 text-red-700';
    case 'not_configured':
      return 'bg-amber-100 text-amber-800';
    default:
      return 'bg-brand-blue-tint text-brand-blue';
  }
}

export function CrmFunnelPanel({
  quotes,
  onRefresh,
}: {
  quotes: QuoteRecord[];
  onRefresh: () => Promise<void>;
}) {
  const [sourceFilter, setSourceFilter] = useState<'Todas' | LeadSource>('Todas');
  const [showAddForm, setShowAddForm] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadSource, setLeadSource] = useState<LeadSource>('Instagram');
  const [leadService, setLeadService] = useState<string>(SERVICES[0].title);
  const [leadLocation, setLeadLocation] = useState('Porto');
  const [leadDescription, setLeadDescription] = useState('');
  const [savingLead, setSavingLead] = useState(false);
  const [leadBanner, setLeadBanner] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [syncLogs, setSyncLogs] = useState<CrmSyncLogEntry[]>(() => getCrmSyncLogs());

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://almeidapladur.pt';

  const funnelStats = useMemo(() => {
    const total = quotes.length;
    const topo = quotes.filter((q) => q.status === 'Novo').length;
    const qualificacao = quotes.filter(
      (q) => q.status === 'Em análise' || q.status === 'Visita agendada',
    ).length;
    const proposta = quotes.filter(
      (q) => q.status === 'Orçamento em preparação' || q.status === 'Orçamento enviado',
    ).length;
    const ganho = quotes.filter(
      (q) => q.status === 'Aceite' || q.status === 'Concluído',
    ).length;
    return {
      total,
      topo,
      qualificacao,
      proposta,
      ganho,
      winRate: total > 0 ? Math.round((ganho / total) * 100) : 0,
    };
  }, [quotes]);

  const sourceCounts = useMemo(() => {
    const counts = new Map<LeadSource, number>();
    for (const s of LEAD_SOURCES) counts.set(s, 0);
    for (const q of quotes) {
      const s = q.source ?? 'Website';
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
    return counts;
  }, [quotes]);

  const filteredQuotes = useMemo(() => {
    if (sourceFilter === 'Todas') return quotes;
    return quotes.filter((q) => (q.source ?? 'Website') === sourceFilter);
  }, [quotes, sourceFilter]);

  const handleStageChange = async (id: string, nextStatus: QuoteStatus) => {
    await updateQuoteStatus(id, nextStatus);
    await onRefresh();
    setSyncLogs(getCrmSyncLogs());
  };

  const handleAddSocialLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadDescription.trim()) return;
    setSavingLead(true);
    setLeadBanner(null);
    try {
      const created = await createSocialLead({
        name: leadName,
        phone: leadPhone,
        email: leadEmail,
        source: leadSource,
        service: leadService,
        location: leadLocation,
        description: leadDescription,
      });
      setLeadName('');
      setLeadPhone('');
      setLeadEmail('');
      setLeadDescription('');
      setShowAddForm(false);
      setLeadBanner(`Lead ${created.referenceCode} (${leadSource}) registado no funil CRM.`);
      await onRefresh();
      setSyncLogs(getCrmSyncLogs());
    } finally {
      setSavingLead(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failures on non-HTTPS browsers
    }
  };

  const handleExportCsv = () => {
    const csv = exportLeadsToCsv(filteredQuotes);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `almeida-pladur-crm-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Top Actions */}
      <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-blue">
              Pipeline Comercial & Atribuição Bidirecional
            </span>
            <h2 className="font-display text-xl font-semibold text-brand-black">
              CRM & Funil de Vendas ({funnelStats.total} leads)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-brand-blue-hover"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Registar Lead Social</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-brand-blue"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Exportar CSV</span>
            </button>
          </div>
        </div>

        {leadBanner && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            {leadBanner}
          </div>
        )}

        {/* Collapsible Social DM Lead Capture Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddSocialLead}
            className="rounded-2xl border border-brand-grey-light bg-brand-ivory/60 p-4 space-y-3 text-xs"
          >
            <p className="font-semibold text-brand-black">
              Registar contacto recebido via Instagram, Facebook, TikTok, LinkedIn ou WhatsApp
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder="Nome do cliente *"
                aria-label="Nome do lead social"
                className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2"
              />
              <select
                value={leadSource}
                onChange={(e) => setLeadSource(e.target.value as LeadSource)}
                aria-label="Rede de origem"
                className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2"
              >
                {LEAD_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    Origem: {s}
                  </option>
                ))}
              </select>
              <select
                value={leadService}
                onChange={(e) => setLeadService(e.target.value)}
                aria-label="Serviço pretendido"
                className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2"
              >
                {SERVICES.map((srv) => (
                  <option key={srv.id} value={srv.title}>
                    {srv.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="tel"
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                placeholder="Telefone / WhatsApp"
                aria-label="Telefone do lead social"
                className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2"
              />
              <input
                type="email"
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                placeholder="Email (opcional)"
                aria-label="Email do lead social"
                className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2"
              />
              <input
                type="text"
                value={leadLocation}
                onChange={(e) => setLeadLocation(e.target.value)}
                placeholder="Localização (ex.: Porto)"
                aria-label="Localização do lead social"
                className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2"
              />
            </div>
            <textarea
              required
              rows={2}
              value={leadDescription}
              onChange={(e) => setLeadDescription(e.target.value)}
              placeholder="Notas do pedido recebido na DM / comentário / chamada *"
              aria-label="Descrição do lead social"
              className="w-full rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingLead}
                className="rounded-full bg-brand-blue px-5 py-2 text-xs font-semibold text-white hover:bg-brand-blue-hover disabled:opacity-60"
              >
                {savingLead ? 'A guardar...' : 'Guardar no Funil CRM'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {/* 4 Grouped Funnel Stage Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: 'Topo · Novos', count: funnelStats.topo, hint: 'Entrada inicial' },
            { label: 'Qualificação', count: funnelStats.qualificacao, hint: 'Em análise / Visita' },
            { label: 'Proposta', count: funnelStats.proposta, hint: 'Orçamento enviado' },
            {
              label: 'Fecho · Ganho',
              count: funnelStats.ganho,
              hint: `Conversão: ${funnelStats.winRate}%`,
            },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-brand-grey-light bg-brand-ivory/50 p-4"
            >
              <span className="text-[11px] font-medium text-brand-grey-muted">{card.label}</span>
              <p className="mt-1 font-display text-2xl font-bold text-brand-black">{card.count}</p>
              <span className="text-[11px] text-brand-blue">{card.hint}</span>
            </div>
          ))}
        </div>

        {/* Source Filter Strip */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-brand-black">Origem dos Leads (Website ↔ Redes):</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSourceFilter('Todas')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                sourceFilter === 'Todas'
                  ? 'bg-[#171717] text-white dark:bg-brand-blue'
                  : 'bg-brand-ivory text-brand-black hover:bg-brand-grey-light'
              }`}
            >
              Todas ({quotes.length})
            </button>
            {LEAD_SOURCES.map((src) => {
              const count = sourceCounts.get(src) ?? 0;
              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSourceFilter(src)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    sourceFilter === src
                      ? 'bg-brand-blue text-white'
                      : 'bg-brand-ivory text-brand-black hover:bg-brand-grey-light'
                  }`}
                >
                  {src} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pipeline Table */}
      <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-brand-black">
          Leads em Pipeline ({filteredQuotes.length})
        </h3>

        {filteredQuotes.length === 0 ? (
          <p className="rounded-2xl bg-brand-ivory/60 p-6 text-center text-xs text-brand-grey-muted">
            Ainda não existem leads para o filtro selecionado. Submeta um orçamento no funil ou
            registe um lead vindo das redes sociais.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredQuotes.map((q) => {
              const hasPhone = Boolean(q.phone && /\d{9}/.test(q.phone));
              const waHref = hasPhone
                ? buildWhatsAppUrl(
                    `https://wa.me/${q.phone.replace(/\D/g, '')}`,
                    `Olá ${q.name}, sobre o pedido ${q.referenceCode} (${q.service}) da ALMEIDA PLADUR:`,
                  )
                : null;
              const hasEmail = Boolean(q.email && !q.email.startsWith('sem-email@'));

              return (
                <div
                  key={q.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-brand-grey-light bg-brand-ivory/40 p-4 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-brand-blue">{q.referenceCode}</span>
                      <span className="rounded-full bg-brand-blue-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand-blue">
                        {q.source ?? 'Website'}
                      </span>
                      {q.utmCampaign && (
                        <span className="rounded-full bg-brand-grey-light px-2.5 py-0.5 text-[10px] text-brand-grey-muted">
                          {q.utmCampaign}
                        </span>
                      )}
                    </div>
                    <p className="font-display text-sm font-semibold text-brand-black">
                      {q.name} · <span className="font-normal text-brand-grey-muted">{q.service}</span>
                    </p>
                    <p className="text-brand-grey-muted">
                      {q.location} {q.areaM2 ? `· ${q.areaM2} m²` : ''} · {q.phone}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Estado de ${q.referenceCode}`}
                      value={q.status}
                      onChange={(e) => void handleStageChange(q.id, e.target.value as QuoteStatus)}
                      className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-1.5 text-xs font-semibold text-brand-black"
                    >
                      {QUOTE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Contactar no WhatsApp"
                        className="inline-flex items-center gap-1 rounded-full bg-[#15803d] px-3 py-1.5 text-[11px] font-semibold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    {hasPhone && (
                      <a
                        href={`tel:${q.phone.replace(/[^\d+]/g, '')}`}
                        title="Ligar"
                        className="inline-flex items-center justify-center rounded-full border border-brand-grey-light p-1.5 text-brand-black hover:border-brand-blue"
                      >
                        <Phone className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {hasEmail && (
                      <a
                        href={buildMailtoUrl(
                          `mailto:${q.email}`,
                          `Seguimento ${q.referenceCode} — ALMEIDA PLADUR`,
                          `Olá ${q.name},\n\nDando seguimento ao seu pedido (${q.service}):`,
                        )}
                        title="Enviar Gmail"
                        className="inline-flex items-center justify-center rounded-full border border-brand-grey-light p-1.5 text-brand-black hover:border-brand-blue"
                      >
                        <Mail className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* UTM Bio-Link Generator + Bidirectional Webhook Sync */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-brand-black">
              Gerador de Links Bio & Campanhas (Redes → Site)
            </h3>
            <p className="mt-1 text-xs text-brand-grey-muted">
              Copie estes links com UTM para colocar na Bio do Instagram, TikTok, Facebook e
              LinkedIn — o funil identifica automaticamente a origem de cada cliente.
            </p>
          </div>
          <div className="space-y-2.5 text-xs">
            {SOCIAL_CAMPAIGN_SOURCES.map((src) => {
              const link = buildInboundBioUrl(origin, src);
              const isCopied = copiedId === `bio-${src}`;
              return (
                <div
                  key={src}
                  className="flex items-center justify-between gap-3 rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-3 py-2"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-brand-black">{src}</span>
                    <p className="truncate font-mono text-[11px] text-brand-grey-muted">{link}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy(`bio-${src}`, link)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#171717] px-3 py-1.5 text-[11px] font-semibold text-white dark:bg-brand-blue"
                  >
                    {isCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{isCopied ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-brand-black">
                Sincronização Webhook CRM (Bidirecional)
              </h3>
              <p className="mt-1 text-xs text-brand-grey-muted">
                Integração segura sem segredos no browser (Make.com, n8n, Zapier, HubSpot, Meta Lead Ads).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSyncLogs(getCrmSyncLogs())}
              title="Atualizar histórico"
              className="rounded-full border border-brand-grey-light p-2 text-brand-black hover:border-brand-blue"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2 rounded-2xl bg-brand-ivory/50 p-3.5 text-xs">
            <p className="text-brand-black">
              <strong>Saída (Site → CRM):</strong>{' '}
              <code className="font-mono text-[11px]">POST {origin}/api/crm-outbound</code> (via{' '}
              <code className="font-mono text-[11px]">CRM_WEBHOOK_URL</code>)
            </p>
            <p className="text-brand-black break-all">
              <strong>Entrada (Redes → Site):</strong>{' '}
              <code className="font-mono text-[11px]">POST {origin}/api/crm-inbound</code> (header{' '}
              <code className="font-mono text-[11px]">x-crm-webhook-secret</code>)
            </p>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-brand-black">
              Últimos eventos ({syncLogs.length})
            </span>
            {syncLogs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearCrmSyncLogs();
                  setSyncLogs([]);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-brand-grey-muted hover:text-red-600"
              >
                <Trash2 className="h-3 w-3" />
                <span>Limpar histórico</span>
              </button>
            )}
          </div>

          {syncLogs.length === 0 ? (
            <p className="rounded-xl bg-brand-ivory/40 p-4 text-center text-xs text-brand-grey-muted">
              Os eventos aparecem aqui quando um orçamento ou lead é criado ou muda de estado.
            </p>
          ) : (
            <div className="max-h-48 space-y-2 overflow-y-auto pr-1 text-xs">
              {syncLogs.slice(0, 10).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-brand-grey-light px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-brand-black">
                        {entry.reference}
                      </span>
                      <span className="text-[11px] text-brand-grey-muted">{entry.event}</span>
                    </div>
                    <p className="truncate text-[11px] text-brand-grey-muted">{entry.message}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${getSyncBadgeClass(entry.status)}`}
                  >
                    {entry.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          <p className="inline-flex items-center gap-1.5 text-[11px] text-brand-grey-muted">
            <ExternalLink className="h-3 w-3" />
            <span>Configure as chaves apenas no .env local ou nas Environment Variables da Vercel.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
