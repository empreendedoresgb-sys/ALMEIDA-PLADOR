import type { QuoteRecord } from '../services/repository';

export const LEAD_SOURCES = [
  'Website',
  'Instagram',
  'Facebook',
  'TikTok',
  'LinkedIn',
  'WhatsApp',
  'Gmail',
  'Google',
  'Direto',
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export interface LeadAttribution {
  source: LeadSource;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  referrer?: string;
  landingPath?: string;
  capturedAt: string;
}

const ATTRIBUTION_STORAGE_KEY = 'ap_lead_attribution_v1';
const memoryAttribution = new Map<string, string>();

const SOURCE_RULES: Array<[RegExp, LeadSource]> = [
  [/instagram|ig\b/i, 'Instagram'],
  [/facebook|fb\b/i, 'Facebook'],
  [/tiktok/i, 'TikTok'],
  [/linkedin/i, 'LinkedIn'],
  [/whatsapp|wa\.me/i, 'WhatsApp'],
  [/gmail|mail|email|newsletter/i, 'Gmail'],
  [/google|gclid/i, 'Google'],
  [/funil|website|site/i, 'Website'],
];

export function normalizeLeadSource(raw?: string | null): LeadSource {
  const val = (raw ?? '').trim();
  if (!val) return 'Website';
  const exact = LEAD_SOURCES.find((s) => s.toLowerCase() === val.toLowerCase());
  if (exact) return exact;
  for (const [pattern, mapped] of SOURCE_RULES) {
    if (pattern.test(val)) return mapped;
  }
  return 'Website';
}

export function detectSourceFromParams(
  params: URLSearchParams,
  referrer = '',
): LeadSource {
  const utmSource = params.get('utm_source') ?? params.get('source') ?? params.get('origem') ?? '';
  if (utmSource.trim()) {
    return normalizeLeadSource(utmSource);
  }
  if (params.get('fbclid')) return 'Facebook';
  if (params.get('ttclid')) return 'TikTok';
  if (params.get('li_fat_id')) return 'LinkedIn';
  if (params.get('gclid')) return 'Google';

  if (referrer.trim()) {
    for (const [pattern, mapped] of SOURCE_RULES) {
      if (pattern.test(referrer)) return mapped;
    }
  }
  return 'Direto';
}

export function getStoredAttribution(): LeadAttribution {
  try {
    const raw =
      typeof sessionStorage !== 'undefined'
        ? sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY)
        : memoryAttribution.get(ATTRIBUTION_STORAGE_KEY) ?? null;
    if (raw) {
      const parsed = JSON.parse(raw) as LeadAttribution;
      if (parsed && parsed.source) return parsed;
    }
  } catch {
    // Ignore storage read failures
  }
  return {
    source: 'Website',
    capturedAt: new Date().toISOString(),
  };
}

export function captureAttributionFromUrl(): LeadAttribution {
  if (typeof window === 'undefined') {
    return { source: 'Website', capturedAt: new Date().toISOString() };
  }
  const params = new URLSearchParams(window.location.search);
  const referrer = typeof document !== 'undefined' ? document.referrer : '';
  const hasExplicitParam = Boolean(
    params.get('utm_source') ||
      params.get('source') ||
      params.get('origem') ||
      params.get('fbclid') ||
      params.get('ttclid') ||
      params.get('li_fat_id') ||
      params.get('gclid'),
  );

  const existing = getStoredAttribution();
  if (!hasExplicitParam && existing.landingPath && !referrer) {
    return existing;
  }

  const detected = detectSourceFromParams(params, referrer);
  const next: LeadAttribution = {
    source: detected === 'Direto' ? 'Website' : detected,
    utmSource: params.get('utm_source') ?? undefined,
    utmMedium: params.get('utm_medium') ?? undefined,
    utmCampaign: params.get('utm_campaign') ?? undefined,
    utmContent: params.get('utm_content') ?? undefined,
    referrer: referrer || undefined,
    landingPath: window.location.pathname,
    capturedAt: new Date().toISOString(),
  };

  try {
    const serialized = JSON.stringify(next);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, serialized);
    } else {
      memoryAttribution.set(ATTRIBUTION_STORAGE_KEY, serialized);
    }
  } catch {
    // Ignore storage write errors
  }

  return next;
}

export function buildTrackedOutboundUrl(
  rawUrl: string,
  campaign: string,
  content?: string,
): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const u = new URL(trimmed);
    u.searchParams.set('utm_source', 'almeidapladur_web');
    u.searchParams.set('utm_medium', 'website_referral');
    u.searchParams.set('utm_campaign', campaign);
    if (content) u.searchParams.set('utm_content', content);
    return u.toString();
  } catch {
    return trimmed;
  }
}

export function buildInboundBioUrl(
  baseOrigin: string,
  source: Exclude<LeadSource, 'Direto'>,
  campaign = 'bio_perfil',
  path = '/orcamento',
): string {
  const cleanOrigin = baseOrigin.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const u = new URL(`${cleanOrigin}${cleanPath}`);
  u.searchParams.set('utm_source', source.toLowerCase());
  u.searchParams.set('utm_medium', source === 'WhatsApp' ? 'messaging' : 'social');
  u.searchParams.set('utm_campaign', campaign);
  return u.toString();
}

function escapeCsvCell(value: string | number | undefined): string {
  const text = String(value ?? '');
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function exportLeadsToCsv(quotes: QuoteRecord[]): string {
  const headers = [
    'Referencia',
    'Estado',
    'Origem',
    'Campanha',
    'Nome',
    'Telefone',
    'Email',
    'Localizacao',
    'Imovel',
    'Servico',
    'Area_m2',
    'Prazo',
    'Data',
  ];
  const rows = quotes.map((q) => [
    q.referenceCode,
    q.status,
    q.source ?? 'Website',
    q.utmCampaign ?? '',
    q.name,
    q.phone,
    q.email,
    q.location,
    q.propertyType,
    q.service,
    q.areaM2 ?? '',
    q.desiredTimeline ?? '',
    q.createdAt,
  ]);
  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}
