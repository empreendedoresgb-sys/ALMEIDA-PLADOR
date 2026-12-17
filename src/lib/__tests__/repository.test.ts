import { describe, expect, it } from 'vitest';
import { QUOTE_STATUSES } from '../../data/site';
import {
  addTestimonial,
  computeDashboardKpis,
  createMessage,
  createQuote,
  getMessages,
  getQuotes,
  getTestimonials,
  toggleTestimonialApproval,
  updateQuoteStatus,
} from '../../services/repository';

describe('Repositório Local (Orçamentos, Mensagens, KPIs e Testemunhos)', () => {
  it('cria orçamento e atualiza pelos 8 estados com cálculo de KPIs', async () => {
    const q1 = await createQuote(
      {
        name: 'Cliente Teste',
        email: 'cliente@exemplo.pt',
        phone: '+351 910 000 000',
        location: 'Vila Nova de Gaia',
        propertyType: 'Apartamento',
        service: 'Divisórias em Pladur',
        areaM2: 40,
        description: 'Divisória acústica entre sala e escritório.',
        gdprConsent: true,
        website: '',
      },
      ['sala.jpg'],
    );

    expect(q1.referenceCode).toMatch(/^AP-\d{6}-\d{4}$/);
    expect(q1.status).toBe('Novo');

    for (const status of QUOTE_STATUSES) {
      const updated = await updateQuoteStatus(q1.id, status, `Nota para ${status}`);
      expect(updated?.status).toBe(status);
    }

    const q2 = await createQuote({
      name: 'Cliente Dois',
      email: 'dois@exemplo.pt',
      phone: '+351 920 000 000',
      location: 'Porto',
      propertyType: 'Loja / Espaço Comercial',
      service: 'Tetos falsos e rebaixados',
      description: 'Teto falso com iluminação embutida em loja.',
      gdprConsent: true,
      website: '',
    });
    await updateQuoteStatus(q2.id, 'Aceite');

    const msg = await createMessage({
      name: 'Arq. Sofia',
      email: 'sofia@atelier.pt',
      subject: 'Parceria técnica',
      message: 'Contacto para orçamento de moradia no Porto.',
      gdprConsent: true,
      website: '',
    });
    expect(msg.isRead).toBe(false);

    const quotes = await getQuotes();
    const messages = await getMessages();
    const kpis = computeDashboardKpis(quotes, messages);
    expect(kpis.totalQuotes).toBeGreaterThanOrEqual(2);
    expect(kpis.activeWorksCount).toBeGreaterThanOrEqual(1);
    expect(kpis.unreadMessagesCount).toBeGreaterThanOrEqual(1);
  });

  it('gere aprovação e ocultação de testemunhos sem inventar dados iniciais', async () => {
    const initialApproved = await getTestimonials(true);
    expect(initialApproved.length).toBe(0);

    const t = await addTestimonial('Rui Martins', 'Remodelação T3 Porto', 'Excelente rigor no barramento.', false);
    expect(t.approved).toBe(false);

    const toggled = await toggleTestimonialApproval(t.id);
    expect(toggled?.approved).toBe(true);

    const visible = await getTestimonials(true);
    expect(visible.some((item) => item.id === t.id)).toBe(true);
  });
});
