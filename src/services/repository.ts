import type { SupabaseClient } from '@supabase/supabase-js';
import { CONTACTS, BRAND, type QuoteStatus } from '../data/site';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { getStoredAttribution, type LeadSource } from '../lib/attribution';
import type { ContactMessageInput, QuoteRequestInput } from '../lib/validation';
import { dispatchCrmEvent } from './crmAdapter';

export interface QuoteRecord {
  id: string;
  referenceCode: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  propertyType: string;
  service: string;
  areaM2?: number;
  description: string;
  indicativeBudget?: string;
  desiredTimeline?: string;
  photoNames: string[];
  status: QuoteStatus;
  adminNotes?: string;
  source?: LeadSource;
  utmCampaign?: string;
  utmMedium?: string;
  referrer?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MessageRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  isRead: boolean;
  source?: LeadSource;
  utmCampaign?: string;
  utmMedium?: string;
  createdAt: string;
}

export interface TestimonialRecord {
  id: string;
  authorName: string;
  projectContext: string;
  quote: string;
  approved: boolean;
  createdAt: string;
}

export interface SiteSettings {
  phonePrimary: string;
  phoneSecondary: string;
  email: string;
  slogan: string;
  lema: string;
  location: string;
}

export type AdminRole = 'owner' | 'admin';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
  addedBy?: string;
  createdAt: string;
}

export const PRIMARY_OWNER_EMAIL = 'almeidanandinho2012@gmail.com';

export interface AuditLogEntry {
  id: string;
  action: string;
  entity: string;
  entityId?: string;
  actorEmail?: string;
  summary: string;
  createdAt: string;
}

export interface DashboardKpis {
  totalQuotes: number;
  inAnalysisCount: number;
  sentCount: number;
  acceptedCount: number;
  conversionRate: number;
  activeWorksCount: number;
  unreadMessagesCount: number;
}

const STORAGE_KEYS = {
  quotes: 'ap_quotes_v1',
  messages: 'ap_messages_v1',
  testimonials: 'ap_testimonials_v1',
  projects: 'ap_custom_projects_v1',
  settings: 'ap_site_settings_v1',
  audit: 'ap_audit_logs_v1',
  rateLimit: 'ap_rate_limit_v1',
  admins: 'ap_admin_users_v1',
} as const;

const memoryFallback = new Map<string, string>();

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw =
      typeof localStorage !== 'undefined' ? localStorage.getItem(key) : memoryFallback.get(key) ?? null;
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  const serialized = JSON.stringify(value);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, serialized);
    } else {
      memoryFallback.set(key, serialized);
    }
  } catch {
    memoryFallback.set(key, serialized);
  }
}

let cachedSupabase: SupabaseClient | null | undefined;

export function isSupabaseConfigured(): boolean {
  const url = import.meta.env?.VITE_SUPABASE_URL;
  const anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;
  return Boolean(url && anonKey && typeof url === 'string' && typeof anonKey === 'string');
}

export async function getSupabaseClientAsync(): Promise<SupabaseClient | null> {
  if (cachedSupabase !== undefined) return cachedSupabase;
  if (!isSupabaseConfigured()) {
    cachedSupabase = null;
    return null;
  }
  const url = import.meta.env.VITE_SUPABASE_URL as string;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  const { createClient } = await import('@supabase/supabase-js');
  cachedSupabase = createClient(url, anonKey, {
    global: {
      fetch: (input, init) => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        return fetch(input, { ...init, signal: controller.signal }).finally(() =>
          clearTimeout(timeout),
        );
      },
    },
  });
  return cachedSupabase;
}

export function checkRateLimit(bucket: 'quote' | 'contact', cooldownMs = 20000): boolean {
  const now = Date.now();
  const state = readStorage<Record<string, number>>(STORAGE_KEYS.rateLimit, {});
  const last = state[bucket] ?? 0;
  if (now - last < cooldownMs) {
    return false;
  }
  state[bucket] = now;
  writeStorage(STORAGE_KEYS.rateLimit, state);
  return true;
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function generateReferenceCode(): string {
  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `AP-${ym}-${rand}`;
}

function appendAuditLog(
  action: string,
  entity: string,
  summary: string,
  entityId?: string,
  actorEmail?: string,
): void {
  const logs = readStorage<AuditLogEntry[]>(STORAGE_KEYS.audit, []);
  const entry: AuditLogEntry = {
    id: generateId('aud'),
    action,
    entity,
    entityId,
    actorEmail,
    summary,
    createdAt: new Date().toISOString(),
  };
  writeStorage(STORAGE_KEYS.audit, [entry, ...logs].slice(0, 100));
}

export async function getQuotes(): Promise<QuoteRecord[]> {
  const sb = await getSupabaseClientAsync();
  if (sb) {
    const { data, error } = await sb
      .from('quote_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) {
      return data.map((row) => ({
        id: row.id,
        referenceCode: row.reference_code,
        name: row.name,
        email: row.email,
        phone: row.phone,
        location: row.location,
        propertyType: row.property_type,
        service: row.service,
        areaM2: row.area_m2 ?? undefined,
        description: row.description,
        indicativeBudget: row.indicative_budget ?? undefined,
        desiredTimeline: row.desired_timeline ?? undefined,
        photoNames: Array.isArray(row.photo_urls) ? row.photo_urls : [],
        status: row.status as QuoteStatus,
        adminNotes: row.admin_notes ?? undefined,
        source: (row.lead_source as LeadSource | undefined) ?? 'Website',
        utmCampaign: row.utm_campaign ?? undefined,
        utmMedium: row.utm_medium ?? undefined,
        referrer: row.referrer ?? undefined,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));
    }
  }
  return readStorage<QuoteRecord[]>(STORAGE_KEYS.quotes, []);
}

export async function createQuote(
  input: QuoteRequestInput,
  photoNames: string[] = [],
  sourceOverride?: LeadSource,
): Promise<QuoteRecord> {
  const now = new Date().toISOString();
  const attr = getStoredAttribution();
  const leadSource = sourceOverride ?? attr.source ?? 'Website';

  const record: QuoteRecord = {
    id: generateId('orc'),
    referenceCode: generateReferenceCode(),
    name: input.name,
    email: input.email,
    phone: input.phone,
    location: input.location,
    propertyType: input.propertyType,
    service: input.service,
    areaM2: input.areaM2,
    description: input.description,
    indicativeBudget: input.indicativeBudget || undefined,
    desiredTimeline: input.desiredTimeline || undefined,
    photoNames,
    status: 'Novo',
    source: leadSource,
    utmCampaign: attr.utmCampaign,
    utmMedium: attr.utmMedium,
    referrer: attr.referrer,
    createdAt: now,
    updatedAt: now,
  };

  const sb = await getSupabaseClientAsync();
  if (sb) {
    const { error } = await sb.from('quote_requests').insert({
      reference_code: record.referenceCode,
      name: record.name,
      email: record.email,
      phone: record.phone,
      location: record.location,
      property_type: record.propertyType,
      service: record.service,
      area_m2: record.areaM2 ?? null,
      description: record.description,
      indicative_budget: record.indicativeBudget ?? null,
      desired_timeline: record.desiredTimeline ?? null,
      photo_urls: photoNames,
      status: 'Novo',
      gdpr_consent: true,
      lead_source: record.source ?? 'Website',
      utm_campaign: record.utmCampaign ?? null,
      utm_medium: record.utmMedium ?? null,
      referrer: record.referrer ?? null,
    });
    if (error) {
      throw new Error('Não foi possível registar o pedido no servidor. Tente novamente ou contacte por telefone.');
    }
  }

  const existing = readStorage<QuoteRecord[]>(STORAGE_KEYS.quotes, []);
  writeStorage(STORAGE_KEYS.quotes, [record, ...existing]);
  appendAuditLog(
    'CREATE',
    'quote_requests',
    `Novo pedido ${record.referenceCode} (${record.service} · Origem: ${leadSource})`,
    record.id,
  );
  void dispatchCrmEvent('lead.created', {
    id: record.id,
    referenceCode: record.referenceCode,
    name: record.name,
    email: record.email,
    phone: record.phone,
    location: record.location,
    propertyType: record.propertyType,
    service: record.service,
    areaM2: record.areaM2,
    desiredTimeline: record.desiredTimeline,
    status: record.status,
    source: record.source,
    utmCampaign: record.utmCampaign,
    utmMedium: record.utmMedium,
    createdAt: record.createdAt,
  });
  return record;
}

export async function updateQuoteStatus(
  id: string,
  status: QuoteStatus,
  adminNotes?: string,
): Promise<QuoteRecord | null> {
  const now = new Date().toISOString();
  const sb = await getSupabaseClientAsync();
  if (sb) {
    await sb
      .from('quote_requests')
      .update({ status, admin_notes: adminNotes ?? null, updated_at: now })
      .eq('id', id);
  }

  const existing = readStorage<QuoteRecord[]>(STORAGE_KEYS.quotes, []);
  let updated: QuoteRecord | null = null;
  const next = existing.map((q) => {
    if (q.id === id) {
      updated = { ...q, status, adminNotes: adminNotes ?? q.adminNotes, updatedAt: now };
      return updated;
    }
    return q;
  });
  writeStorage(STORAGE_KEYS.quotes, next);
  if (updated !== null) {
    const confirmed = updated as QuoteRecord;
    appendAuditLog('UPDATE_STATUS', 'quote_requests', `Estado alterado para "${status}"`, id);
    void dispatchCrmEvent('lead.stage_changed', {
      id: confirmed.id,
      referenceCode: confirmed.referenceCode,
      status: confirmed.status,
      source: confirmed.source ?? 'Website',
      updatedAt: now,
    });
  }
  return updated;
}

export async function getMessages(): Promise<MessageRecord[]> {
  const sb = await getSupabaseClientAsync();
  if (sb) {
    const { data, error } = await sb
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) {
      return data.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone ?? undefined,
        subject: row.subject,
        message: row.message,
        isRead: Boolean(row.is_read),
        source: (row.lead_source as LeadSource | undefined) ?? 'Website',
        utmCampaign: row.utm_campaign ?? undefined,
        utmMedium: row.utm_medium ?? undefined,
        createdAt: row.created_at,
      }));
    }
  }
  return readStorage<MessageRecord[]>(STORAGE_KEYS.messages, []);
}

export async function createMessage(
  input: ContactMessageInput,
  sourceOverride?: LeadSource,
): Promise<MessageRecord> {
  const attr = getStoredAttribution();
  const leadSource = sourceOverride ?? attr.source ?? 'Website';
  const record: MessageRecord = {
    id: generateId('msg'),
    name: input.name,
    email: input.email,
    phone: input.phone || undefined,
    subject: input.subject,
    message: input.message,
    isRead: false,
    source: leadSource,
    utmCampaign: attr.utmCampaign,
    utmMedium: attr.utmMedium,
    createdAt: new Date().toISOString(),
  };

  const sb = await getSupabaseClientAsync();
  if (sb) {
    const { error } = await sb.from('contact_messages').insert({
      name: record.name,
      email: record.email,
      phone: record.phone ?? null,
      subject: record.subject,
      message: record.message,
      lead_source: record.source ?? 'Website',
      utm_campaign: record.utmCampaign ?? null,
      utm_medium: record.utmMedium ?? null,
    });
    if (error) {
      throw new Error('Não foi possível enviar a mensagem no momento. Utilize o contacto telefónico ou WhatsApp.');
    }
  }

  const existing = readStorage<MessageRecord[]>(STORAGE_KEYS.messages, []);
  writeStorage(STORAGE_KEYS.messages, [record, ...existing]);
  appendAuditLog(
    'CREATE',
    'contact_messages',
    `Mensagem recebida: ${record.subject} (Origem: ${leadSource})`,
    record.id,
  );
  void dispatchCrmEvent('message.created', {
    id: record.id,
    name: record.name,
    email: record.email,
    phone: record.phone,
    subject: record.subject,
    source: record.source,
    utmCampaign: record.utmCampaign,
    createdAt: record.createdAt,
  });
  return record;
}

export async function markMessageRead(id: string, isRead = true): Promise<void> {
  const sb = await getSupabaseClientAsync();
  if (sb) {
    await sb.from('contact_messages').update({ is_read: isRead }).eq('id', id);
  }
  const existing = readStorage<MessageRecord[]>(STORAGE_KEYS.messages, []);
  writeStorage(
    STORAGE_KEYS.messages,
    existing.map((m) => (m.id === id ? { ...m, isRead } : m)),
  );
}

export async function getTestimonials(onlyApproved = false): Promise<TestimonialRecord[]> {
  const sb = await getSupabaseClientAsync();
  if (sb) {
    let query = sb.from('testimonials').select('*').order('created_at', { ascending: false });
    if (onlyApproved) query = query.eq('approved', true);
    const { data, error } = await query;
    if (!error && data) {
      return data.map((row) => ({
        id: row.id,
        authorName: row.author_name,
        projectContext: row.project_context,
        quote: row.quote,
        approved: Boolean(row.approved),
        createdAt: row.created_at,
      }));
    }
  }
  const all = readStorage<TestimonialRecord[]>(STORAGE_KEYS.testimonials, []);
  return onlyApproved ? all.filter((t) => t.approved) : all;
}

export async function addTestimonial(
  authorName: string,
  projectContext: string,
  quote: string,
  approved = false,
): Promise<TestimonialRecord> {
  const record: TestimonialRecord = {
    id: generateId('tst'),
    authorName: authorName.trim(),
    projectContext: projectContext.trim(),
    quote: quote.trim(),
    approved,
    createdAt: new Date().toISOString(),
  };
  const existing = readStorage<TestimonialRecord[]>(STORAGE_KEYS.testimonials, []);
  writeStorage(STORAGE_KEYS.testimonials, [record, ...existing]);
  appendAuditLog('CREATE', 'testimonials', `Testemunho adicionado (${authorName})`, record.id);
  return record;
}

export async function toggleTestimonialApproval(id: string): Promise<TestimonialRecord | null> {
  const existing = readStorage<TestimonialRecord[]>(STORAGE_KEYS.testimonials, []);
  let nextApproved: boolean | null = null;
  const next = existing.map((t) => {
    if (t.id === id) {
      nextApproved = !t.approved;
      return { ...t, approved: nextApproved };
    }
    return t;
  });
  writeStorage(STORAGE_KEYS.testimonials, next);
  const updated = next.find((t) => t.id === id) ?? null;
  if (updated) {
    appendAuditLog('TOGGLE_APPROVAL', 'testimonials', `Aprovação alterada para ${updated.approved}`, id);
  }
  return updated;
}

export async function getAllProjects(): Promise<ProjectItem[]> {
  const custom = readStorage<ProjectItem[]>(STORAGE_KEYS.projects, []);
  return [...custom, ...PROJECTS];
}

export async function addCustomProject(
  project: Omit<ProjectItem, 'id' | 'imageKind'>,
): Promise<ProjectItem> {
  const record: ProjectItem = {
    ...project,
    id: generateId('prj'),
    imageKind: 'real',
  };
  const existing = readStorage<ProjectItem[]>(STORAGE_KEYS.projects, []);
  writeStorage(STORAGE_KEYS.projects, [record, ...existing]);
  appendAuditLog('CREATE', 'projects', `Projeto adicionado: ${record.title}`, record.id);
  return record;
}

export async function deleteTestimonial(id: string): Promise<void> {
  const existing = readStorage<TestimonialRecord[]>(STORAGE_KEYS.testimonials, []);
  writeStorage(
    STORAGE_KEYS.testimonials,
    existing.filter((t) => t.id !== id),
  );
  appendAuditLog('DELETE', 'testimonials', 'Testemunho eliminado', id);
}

export async function deleteCustomProject(id: string): Promise<void> {
  const existing = readStorage<ProjectItem[]>(STORAGE_KEYS.projects, []);
  writeStorage(
    STORAGE_KEYS.projects,
    existing.filter((p) => p.id !== id),
  );
  appendAuditLog('DELETE', 'projects', 'Projeto personalizado removido', id);
}

export async function getCustomProjects(): Promise<ProjectItem[]> {
  return readStorage<ProjectItem[]>(STORAGE_KEYS.projects, []);
}

export function getSiteSettings(): SiteSettings {
  return readStorage<SiteSettings>(STORAGE_KEYS.settings, {
    phonePrimary: CONTACTS.phonePrimary,
    phoneSecondary: CONTACTS.phoneSecondary,
    email: CONTACTS.email,
    slogan: BRAND.slogan,
    lema: BRAND.lema,
    location: BRAND.location,
  });
}

export function updateSiteSettings(next: SiteSettings): SiteSettings {
  writeStorage(STORAGE_KEYS.settings, next);
  appendAuditLog('UPDATE', 'settings', 'Configurações institucionais atualizadas');
  return next;
}

export function getAuditLogs(): AuditLogEntry[] {
  return readStorage<AuditLogEntry[]>(STORAGE_KEYS.audit, []);
}

export function computeDashboardKpis(
  quotes: QuoteRecord[],
  messages: MessageRecord[],
): DashboardKpis {
  const totalQuotes = quotes.length;
  const inAnalysisCount = quotes.filter((q) =>
    ['Novo', 'Em análise', 'Visita agendada', 'Orçamento em preparação'].includes(q.status),
  ).length;
  const sentCount = quotes.filter((q) =>
    ['Orçamento enviado', 'Aceite', 'Recusado', 'Concluído'].includes(q.status),
  ).length;
  const acceptedCount = quotes.filter((q) =>
    ['Aceite', 'Concluído'].includes(q.status),
  ).length;
  const activeWorksCount = quotes.filter((q) => q.status === 'Aceite').length;
  const conversionRate =
    sentCount > 0 ? Math.round((acceptedCount / sentCount) * 100) : 0;
  const unreadMessagesCount = messages.filter((m) => !m.isRead).length;

  return {
    totalQuotes,
    inAnalysisCount,
    sentCount,
    acceptedCount,
    conversionRate,
    activeWorksCount,
    unreadMessagesCount,
  };
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function ensureDefaultAdmins(stored: AdminUser[]): AdminUser[] {
  const ownerEmail = normalizeEmail(PRIMARY_OWNER_EMAIL);
  const filtered = stored.filter((a) => normalizeEmail(a.email) !== ownerEmail);
  const existingOwner = stored.find((a) => normalizeEmail(a.email) === ownerEmail);
  const owner: AdminUser = {
    id: existingOwner?.id || 'adm_owner_primary',
    email: ownerEmail,
    name: existingOwner?.name || BRAND.promoter,
    role: 'owner',
    active: true,
    createdAt: existingOwner?.createdAt || '2026-01-01T00:00:00.000Z',
  };
  return [owner, ...filtered];
}

export async function getAuthorizedAdmins(): Promise<AdminUser[]> {
  const sb = await getSupabaseClientAsync();
  if (sb) {
    const { data, error } = await sb
      .from('admin_users')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && data) {
      const mapped: AdminUser[] = data.map((row) => ({
        id: row.id,
        email: normalizeEmail(row.email),
        name: row.name,
        role: row.role === 'owner' ? 'owner' : 'admin',
        active: Boolean(row.active),
        addedBy: row.added_by ?? undefined,
        createdAt: row.created_at,
      }));
      return ensureDefaultAdmins(mapped);
    }
  }
  const stored = readStorage<AdminUser[]>(STORAGE_KEYS.admins, []);
  const ensured = ensureDefaultAdmins(stored);
  if (stored.length === 0) {
    writeStorage(STORAGE_KEYS.admins, ensured);
  }
  return ensured;
}

export async function findActiveAdminByEmail(email: string): Promise<AdminUser | null> {
  const target = normalizeEmail(email);
  if (!target) return null;
  const admins = await getAuthorizedAdmins();
  return admins.find((a) => normalizeEmail(a.email) === target && a.active) ?? null;
}

export async function addAuthorizedAdmin(input: {
  email: string;
  name: string;
  addedBy: string;
}): Promise<AdminUser> {
  const email = normalizeEmail(input.email);
  const name = input.name.trim();
  const addedBy = normalizeEmail(input.addedBy);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Introduza um email válido para o administrador.');
  }
  if (name.length < 2) {
    throw new Error('Indique o nome completo do administrador.');
  }

  const current = await getAuthorizedAdmins();
  if (current.some((a) => normalizeEmail(a.email) === email)) {
    throw new Error('Este email já se encontra registado na lista de administradores.');
  }

  const record: AdminUser = {
    id: generateId('adm'),
    email,
    name,
    role: 'admin',
    active: true,
    addedBy,
    createdAt: new Date().toISOString(),
  };

  const sb = await getSupabaseClientAsync();
  if (sb) {
    const { data, error } = await sb
      .from('admin_users')
      .insert({
        email: record.email,
        name: record.name,
        role: 'admin',
        active: true,
        added_by: record.addedBy,
      })
      .select()
      .single();
    if (error) {
      throw new Error('Não foi possível adicionar o administrador no servidor.');
    }
    if (data) {
      record.id = data.id;
      record.createdAt = data.created_at;
    }
  }

  writeStorage(STORAGE_KEYS.admins, [...current, record]);
  appendAuditLog('ADD_ADMIN', 'admin_users', `Administrador adicionado: ${email}`, record.id, addedBy);
  return record;
}

export async function toggleAuthorizedAdminActive(
  id: string,
  actorEmail: string,
): Promise<AdminUser | null> {
  const current = await getAuthorizedAdmins();
  const target = current.find((a) => a.id === id);
  if (!target) return null;
  if (target.role === 'owner') {
    throw new Error('O administrador principal não pode ser desativado.');
  }

  const nextActive = !target.active;
  const sb = await getSupabaseClientAsync();
  if (sb) {
    await sb.from('admin_users').update({ active: nextActive }).eq('id', id);
  }

  const nextList = current.map((a) => (a.id === id ? { ...a, active: nextActive } : a));
  writeStorage(STORAGE_KEYS.admins, nextList);
  const updated = nextList.find((a) => a.id === id) ?? null;
  if (updated) {
    appendAuditLog(
      'TOGGLE_ADMIN',
      'admin_users',
      `Administrador ${updated.email} alterado para ${nextActive ? 'Ativo' : 'Inativo'}`,
      id,
      actorEmail,
    );
  }
  return updated;
}

export async function removeAuthorizedAdmin(id: string, actorEmail: string): Promise<void> {
  const current = await getAuthorizedAdmins();
  const target = current.find((a) => a.id === id);
  if (!target) return;
  if (target.role === 'owner') {
    throw new Error('O administrador principal não pode ser removido.');
  }

  const sb = await getSupabaseClientAsync();
  if (sb) {
    await sb.from('admin_users').delete().eq('id', id);
  }

  writeStorage(
    STORAGE_KEYS.admins,
    current.filter((a) => a.id !== id),
  );
  appendAuditLog(
    'REMOVE_ADMIN',
    'admin_users',
    `Administrador removido: ${target.email}`,
    id,
    actorEmail,
  );
}

export async function createSocialLead(params: {
  name: string;
  phone?: string;
  email?: string;
  source: LeadSource;
  service: string;
  location?: string;
  description: string;
}): Promise<QuoteRecord> {
  const now = new Date().toISOString();
  const record: QuoteRecord = {
    id: generateId('orc'),
    referenceCode: generateReferenceCode(),
    name: params.name.trim(),
    email: params.email?.trim() || 'sem-email@almeidapladur.pt',
    phone: params.phone?.trim() || 'Contacto via Rede Social',
    location: params.location?.trim() || BRAND.location,
    propertyType: 'Apartamento',
    service: params.service,
    description: params.description.trim(),
    photoNames: [],
    status: 'Novo',
    source: params.source,
    utmCampaign: 'registo_manual_social',
    utmMedium: 'social',
    createdAt: now,
    updatedAt: now,
  };

  const sb = await getSupabaseClientAsync();
  if (sb) {
    const { error } = await sb.from('quote_requests').insert({
      reference_code: record.referenceCode,
      name: record.name,
      email: record.email,
      phone: record.phone,
      location: record.location,
      property_type: record.propertyType,
      service: record.service,
      description: record.description,
      status: 'Novo',
      gdpr_consent: true,
      lead_source: record.source,
      utm_campaign: record.utmCampaign,
      utm_medium: record.utmMedium,
    });
    if (error) {
      throw new Error('Não foi possível registar o lead social no servidor.');
    }
  }

  const existing = readStorage<QuoteRecord[]>(STORAGE_KEYS.quotes, []);
  writeStorage(STORAGE_KEYS.quotes, [record, ...existing]);
  appendAuditLog(
    'CREATE_SOCIAL_LEAD',
    'quote_requests',
    `Lead social (${params.source}): ${record.name} — ${record.referenceCode}`,
    record.id,
  );
  void dispatchCrmEvent('lead.created', {
    id: record.id,
    referenceCode: record.referenceCode,
    name: record.name,
    email: record.email,
    phone: record.phone,
    location: record.location,
    service: record.service,
    status: record.status,
    source: record.source,
    utmCampaign: record.utmCampaign,
    createdAt: record.createdAt,
  });
  return record;
}
