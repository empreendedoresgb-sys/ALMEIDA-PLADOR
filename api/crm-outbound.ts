// Vercel Serverless Function — Outbound CRM Sync (Website -> Make.com / n8n / Zapier / HubSpot)
// Zero secrets in client bundle: reads CRM_WEBHOOK_URL & CRM_WEBHOOK_SECRET from server env only.

const TIMEOUT_MS = 8000;
const MAX_RETRIES = 2;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const webhookUrl = process.env.CRM_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    res.status(200).json({
      ok: true,
      status: 'not_configured',
      message: 'CRM_WEBHOOK_URL não configurado no servidor.',
    });
    return;
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body ?? {};
  const secret = process.env.CRM_WEBHOOK_SECRET?.trim();
  const idempotencyKey =
    req.headers?.['idempotency-key'] || `${String(body?.event ?? 'event')}:${Date.now()}`;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Idempotency-Key': String(idempotencyKey),
        'User-Agent': 'AlmeidaPladur-CRM-Bridge/1.0',
      };
      if (secret) {
        headers['X-Almeida-CRM-Secret'] = secret;
      }

      const upstream = await fetch(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (upstream.ok) {
        res.status(200).json({ ok: true, status: 'synced' });
        return;
      }

      const retryable =
        upstream.status === 429 ||
        upstream.status === 502 ||
        upstream.status === 503 ||
        upstream.status === 504;
      if (attempt < MAX_RETRIES && retryable) {
        await sleep(300 * 2 ** attempt + Math.floor(Math.random() * 120));
        continue;
      }

      res.status(502).json({
        ok: false,
        status: 'failed',
        error: `Upstream CRM respondeu com HTTP ${upstream.status}`,
      });
      return;
    } catch {
      clearTimeout(timer);
      if (attempt < MAX_RETRIES) {
        await sleep(300 * 2 ** attempt + Math.floor(Math.random() * 120));
        continue;
      }
      res.status(504).json({
        ok: false,
        status: 'failed',
        error: 'Timeout ou falha de rede ao contactar CRM externo.',
      });
      return;
    }
  }
}
