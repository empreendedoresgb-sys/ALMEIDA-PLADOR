export type CrmEventType = 'lead.created' | 'lead.stage_changed' | 'message.created';
export type CrmSyncStatus = 'synced' | 'queued_local' | 'not_configured' | 'failed';

export interface CrmSyncLogEntry {
  id: string;
  event: CrmEventType;
  reference: string;
  source: string;
  status: CrmSyncStatus;
  httpStatus?: number;
  message: string;
  createdAt: string;
}

export interface CrmDispatchResult {
  ok: boolean;
  status: CrmSyncStatus;
  httpStatus?: number;
  message: string;
}

const CRM_LOG_KEY = 'ap_crm_sync_log_v1';
const memoryCrmLog = new Map<string, string>();
const DEFAULT_TIMEOUT_MS = 8000;
const MAX_RETRIES = 2;

function readLogs(): CrmSyncLogEntry[] {
  try {
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(CRM_LOG_KEY)
        : memoryCrmLog.get(CRM_LOG_KEY) ?? null;
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CrmSyncLogEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function appendLog(entry: CrmSyncLogEntry): void {
  const next = [entry, ...readLogs()].slice(0, 50);
  const serialized = JSON.stringify(next);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CRM_LOG_KEY, serialized);
    } else {
      memoryCrmLog.set(CRM_LOG_KEY, serialized);
    }
  } catch {
    // Ignore storage write errors
  }
}

export function getCrmSyncLogs(): CrmSyncLogEntry[] {
  return readLogs();
}

export function clearCrmSyncLogs(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(CRM_LOG_KEY);
    } else {
      memoryCrmLog.delete(CRM_LOG_KEY);
    }
  } catch {
    // Ignore storage cleanup errors
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldRetryStatus(status: number): boolean {
  return status === 429 || status === 502 || status === 503 || status === 504;
}

function computeBackoffMs(attempt: number, retryAfterHeader?: string | null): number {
  const parsedAfter = retryAfterHeader ? Number(retryAfterHeader) : NaN;
  if (Number.isFinite(parsedAfter) && parsedAfter > 0 && parsedAfter <= 10) {
    return parsedAfter * 1000;
  }
  const base = Math.min(2000, 250 * 2 ** attempt);
  const jitter = Math.floor(Math.random() * 120);
  return base + jitter;
}

export async function dispatchCrmEvent(
  event: CrmEventType,
  payload: Record<string, unknown>,
  fetchImpl: typeof fetch | undefined = typeof fetch !== 'undefined' ? fetch : undefined,
): Promise<CrmDispatchResult> {
  const reference = String(payload.referenceCode ?? payload.id ?? 'N/A');
  const source = String(payload.source ?? 'Website');

  if (!fetchImpl || typeof window === 'undefined') {
    const res: CrmDispatchResult = {
      ok: true,
      status: 'queued_local',
      message: 'Registo guardado localmente (sem ambiente HTTP ativo).',
    };
    appendLog({
      id: `crm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      event,
      reference,
      source,
      status: res.status,
      message: res.message,
      createdAt: new Date().toISOString(),
    });
    return res;
  }

  const endpoint = '/api/crm-outbound';
  const idempotencyKey = `${event}:${reference}:${String(payload.status ?? payload.createdAt ?? '')}`;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

    try {
      const response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          event,
          timestamp: new Date().toISOString(),
          payload,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (response.ok) {
        let bodyStatus: CrmSyncStatus = 'synced';
        let bodyMsg = 'Sincronizado com CRM externo.';
        try {
          const data = (await response.json()) as { status?: string; message?: string };
          if (data?.status === 'not_configured') {
            bodyStatus = 'not_configured';
            bodyMsg = data.message ?? 'Webhook CRM externo ainda não configurado (.env).';
          } else if (data?.message) {
            bodyMsg = data.message;
          }
        } catch {
          // Non-JSON 200 response still indicates delivery
        }

        const res: CrmDispatchResult = {
          ok: true,
          status: bodyStatus,
          httpStatus: response.status,
          message: bodyMsg,
        };
        appendLog({
          id: `crm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          event,
          reference,
          source,
          status: res.status,
          httpStatus: response.status,
          message: res.message,
          createdAt: new Date().toISOString(),
        });
        return res;
      }

      if (attempt < MAX_RETRIES && shouldRetryStatus(response.status)) {
        await sleep(computeBackoffMs(attempt, response.headers.get('Retry-After')));
        continue;
      }

      const fallbackStatus: CrmSyncStatus = response.status === 404 ? 'queued_local' : 'failed';
      const msg =
        response.status === 404
          ? 'Modo local (endpoint /api/crm-outbound disponível após deploy Vercel).'
          : `Falha na sincronização CRM (HTTP ${response.status}).`;

      appendLog({
        id: `crm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        event,
        reference,
        source,
        status: fallbackStatus,
        httpStatus: response.status,
        message: msg,
        createdAt: new Date().toISOString(),
      });
      return { ok: false, status: fallbackStatus, httpStatus: response.status, message: msg };
    } catch {
      clearTimeout(timer);
      if (attempt < MAX_RETRIES) {
        await sleep(computeBackoffMs(attempt));
        continue;
      }
      const msg = 'Sem ligação ao endpoint CRM externo; lead mantido no CRM local.';
      appendLog({
        id: `crm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        event,
        reference,
        source,
        status: 'queued_local',
        message: msg,
        createdAt: new Date().toISOString(),
      });
      return { ok: false, status: 'queued_local', message: msg };
    }
  }

  return { ok: false, status: 'failed', message: 'Erro inesperado ao sincronizar CRM.' };
}
