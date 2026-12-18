import { describe, expect, it, vi } from 'vitest';
import {
  buildInboundBioUrl,
  buildTrackedOutboundUrl,
  detectSourceFromParams,
  exportLeadsToCsv,
} from '../attribution';
import { dispatchCrmEvent } from '../../services/crmAdapter';
import { createSocialLead, getQuotes } from '../../services/repository';

describe('Funil de Vendas, Atribuição UTM e Integração CRM', () => {
  it('deteta corretamente origens UTM, click-IDs e referrers sociais', () => {
    expect(detectSourceFromParams(new URLSearchParams('utm_source=instagram'))).toBe('Instagram');
    expect(detectSourceFromParams(new URLSearchParams('fbclid=abc123'))).toBe('Facebook');
    expect(detectSourceFromParams(new URLSearchParams('ttclid=xyz987'))).toBe('TikTok');
    expect(detectSourceFromParams(new URLSearchParams('li_fat_id=li456'))).toBe('LinkedIn');
    expect(detectSourceFromParams(new URLSearchParams('utm_source=whatsapp'))).toBe('WhatsApp');
    expect(detectSourceFromParams(new URLSearchParams('gclid=g999'))).toBe('Google');
    expect(detectSourceFromParams(new URLSearchParams(''), 'https://l.instagram.com/')).toBe('Instagram');
    expect(detectSourceFromParams(new URLSearchParams(''))).toBe('Direto');
  });

  it('gera links bidirecionais preservando parâmetros existentes (Facebook profile.php?id=...)', () => {
    const fbTracked = buildTrackedOutboundUrl(
      'https://www.facebook.com/profile.php?id=61584375751847',
      'social_hub',
      'fb',
    );
    const u = new URL(fbTracked);
    expect(u.searchParams.get('id')).toBe('61584375751847');
    expect(u.searchParams.get('utm_source')).toBe('almeidapladur_web');
    expect(u.searchParams.get('utm_campaign')).toBe('social_hub');

    const igBio = buildInboundBioUrl('https://almeidapladur.pt', 'TikTok');
    expect(igBio).toContain('utm_source=tiktok');
    expect(igBio).toContain('/orcamento');
  });

  it('exporta leads para CSV com escape seguro de vírgulas e aspas', () => {
    const csv = exportLeadsToCsv([
      {
        id: 'orc-1',
        referenceCode: 'AP-202612-0001',
        name: 'Maria "Teste", Lda',
        email: 'maria@exemplo.pt',
        phone: '+351 912 345 678',
        location: 'Porto',
        propertyType: 'Apartamento',
        service: 'Tetos falsos e rebaixados',
        description: 'Teto falso com sanca LED',
        photoNames: [],
        status: 'Novo',
        source: 'Instagram',
        createdAt: '2026-12-17T10:00:00Z',
        updatedAt: '2026-12-17T10:00:00Z',
      },
    ]);
    expect(csv).toContain('AP-202612-0001');
    expect(csv).toContain('"Maria ""Teste"", Lda"');
    expect(csv).toContain(',Instagram,');
  });

  it('executa dispatchCrmEvent com retry seguro e fallback sem lançar exceções', async () => {
    const oldWindow = globalThis.window;
    (globalThis as unknown as { window: Record<string, unknown> }).window = {};
    try {
      const okFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ ok: true, status: 'synced' }),
      });
      const resOk = await dispatchCrmEvent('lead.created', { referenceCode: 'AP-1', source: 'Instagram' }, okFetch as unknown as typeof fetch);
      expect(resOk.ok).toBe(true);
      expect(resOk.status).toBe('synced');

      const notCfgFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ ok: true, status: 'not_configured', message: 'Sem URL' }),
      });
      const resNotCfg = await dispatchCrmEvent('lead.created', { referenceCode: 'AP-2' }, notCfgFetch as unknown as typeof fetch);
      expect(resNotCfg.status).toBe('not_configured');

      const retryFetch = vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 503, headers: new Headers() })
        .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ok: true, status: 'synced' }) });
      const resRetry = await dispatchCrmEvent('lead.stage_changed', { referenceCode: 'AP-3' }, retryFetch as unknown as typeof fetch);
      expect(retryFetch).toHaveBeenCalledTimes(2);
      expect(resRetry.ok).toBe(true);

      const err404Fetch = vi.fn().mockResolvedValue({ ok: false, status: 404, headers: new Headers() });
      const res404 = await dispatchCrmEvent('lead.created', { referenceCode: 'AP-4' }, err404Fetch as unknown as typeof fetch);
      expect(res404.ok).toBe(false);
      expect(res404.status).toBe('queued_local');
    } finally {
      (globalThis as unknown as { window: unknown }).window = oldWindow;
    }
  });

  it('regista leads vindos de Instagram e TikTok no repositório local', async () => {
    const igLead = await createSocialLead({
      name: 'Carlos Ferreira',
      phone: '+351 911 222 333',
      source: 'Instagram',
      service: 'Divisórias em Pladur',
      description: 'Pedido via DM no Reel.',
    });
    const ttLead = await createSocialLead({
      name: 'Ana Costa',
      source: 'TikTok',
      service: 'Tetos falsos e rebaixados',
      description: 'Comentário em vídeo de sanca LED.',
    });
    const quotes = await getQuotes();
    expect(quotes.some((q) => q.id === igLead.id && q.source === 'Instagram')).toBe(true);
    expect(quotes.some((q) => q.id === ttLead.id && q.source === 'TikTok')).toBe(true);
  });
});
