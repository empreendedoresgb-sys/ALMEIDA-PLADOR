// Vercel Serverless Function — Inbound Social Lead Webhook
// Receives normalized leads from Instagram/Facebook (Meta Lead Ads), TikTok, LinkedIn, Make.com, n8n, or Zapier.

const ALLOWED_SOURCES = new Set([
  'Website',
  'Instagram',
  'Facebook',
  'TikTok',
  'LinkedIn',
  'WhatsApp',
  'Gmail',
  'Google',
  'Direto',
]);

function normalizeSource(raw: unknown): string {
  const txt = String(raw ?? '').trim();
  for (const item of ALLOWED_SOURCES) {
    if (item.toLowerCase() === txt.toLowerCase()) return item;
  }
  if (/instagram|ig/i.test(txt)) return 'Instagram';
  if (/facebook|fb/i.test(txt)) return 'Facebook';
  if (/tiktok/i.test(txt)) return 'TikTok';
  if (/linkedin/i.test(txt)) return 'LinkedIn';
  if (/whatsapp/i.test(txt)) return 'WhatsApp';
  return 'Instagram';
}

function makeReferenceCode(): string {
  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `AP-${ym}-${rnd}`;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const expectedSecret = process.env.CRM_WEBHOOK_SECRET?.trim();
  if (!expectedSecret) {
    res.status(503).json({ ok: false, error: 'CRM_WEBHOOK_SECRET não configurado no servidor.' });
    return;
  }

  const providedSecret = String(req.headers?.['x-crm-webhook-secret'] ?? '').trim();
  if (!providedSecret || providedSecret !== expectedSecret) {
    res.status(401).json({ ok: false, error: 'Assinatura de webhook inválida.' });
    return;
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body ?? {};
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const phone = String(body.phone ?? '').trim();

  if (!name || (!email && !phone)) {
    res.status(400).json({
      ok: false,
      error: 'Campos obrigatórios em falta: name e (email ou phone).',
    });
    return;
  }

  const referenceCode = makeReferenceCode();
  const leadSource = normalizeSource(body.source ?? body.utm_source);
  const service = String(body.service ?? 'Pladur e Remodelações').trim();
  const location = String(body.location ?? 'Porto e Região Norte').trim();
  const propertyType = String(body.propertyType ?? 'Apartamento').trim();
  const description = String(
    body.description ?? `Lead captado via ${leadSource}.`,
  ).trim();

  const supabaseUrl = process.env.VITE_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (supabaseUrl && serviceRoleKey) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const insertResp = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/rest/v1/quote_requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          reference_code: referenceCode,
          name,
          email: email || 'sem-email@almeidapladur.pt',
          phone: phone || 'Sem telefone',
          location,
          property_type: propertyType,
          service,
          description,
          status: 'Novo',
          gdpr_consent: true,
          lead_source: leadSource,
          utm_campaign: body.utmCampaign ? String(body.utmCampaign) : 'social_inbound',
          utm_medium: 'webhook_inbound',
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!insertResp.ok) {
        res.status(502).json({ ok: false, error: 'Falha ao persistir lead no Supabase.' });
        return;
      }

      res.status(201).json({ ok: true, referenceCode, leadSource, persisted: true });
      return;
    } catch {
      clearTimeout(timer);
      res.status(504).json({ ok: false, error: 'Timeout ao gravar lead no Supabase.' });
      return;
    }
  }

  res.status(201).json({ ok: true, referenceCode, leadSource, persisted: false });
}
