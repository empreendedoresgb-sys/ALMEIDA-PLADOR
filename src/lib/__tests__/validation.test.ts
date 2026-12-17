import { describe, expect, it } from 'vitest';
import {
  contactMessageSchema,
  MAX_UPLOAD_SIZE_BYTES,
  quoteRequestSchema,
  validateUploadFile,
} from '../validation';

describe('Validação de Orçamento e Contactos', () => {
  it('aceita um pedido de orçamento completo e válido', () => {
    const result = quoteRequestSchema.safeParse({
      name: 'Mariana Ferreira',
      email: 'mariana@exemplo.pt',
      phone: '+351 912 345 678',
      location: 'Matosinhos, Porto',
      propertyType: 'Apartamento',
      service: 'Tetos Falsos e Rebaixados',
      areaM2: 75,
      description: 'Teto falso com sanca de iluminação LED na sala e corredor.',
      indicativeBudget: 'A avaliar',
      desiredTimeline: 'Dentro de 1 mês',
      gdprConsent: true,
      website: '',
    });
    expect(result.success).toBe(true);
  });

  it('rejeita pedido quando falta consentimento RGPD ou o honeypot está preenchido', () => {
    const missingConsent = quoteRequestSchema.safeParse({
      name: 'Carlos Mendes',
      email: 'carlos@exemplo.pt',
      phone: '912345678',
      location: 'Porto',
      propertyType: 'Moradia',
      service: 'Divisórias em Pladur',
      description: 'Execução de divisórias acústicas.',
      gdprConsent: false,
      website: '',
    });
    expect(missingConsent.success).toBe(false);

    const botTrap = quoteRequestSchema.safeParse({
      name: 'Spam Bot',
      email: 'bot@exemplo.pt',
      phone: '912345678',
      location: 'Porto',
      propertyType: 'Moradia',
      service: 'Divisórias em Pladur',
      description: 'Texto automático suficientemente longo.',
      gdprConsent: true,
      website: 'http://spam.example',
    });
    expect(botTrap.success).toBe(false);
  });

  it('valida mensagens de contacto corretamente', () => {
    const valid = contactMessageSchema.safeParse({
      name: 'Tiago Costa',
      email: 'tiago@exemplo.pt',
      subject: 'Pedido de visita técnica',
      message: 'Gostaria de agendar visita técnica no Porto esta semana.',
      gdprConsent: true,
      website: '',
    });
    expect(valid.success).toBe(true);

    const shortMsg = contactMessageSchema.safeParse({
      name: 'Tiago Costa',
      email: 'tiago@exemplo.pt',
      subject: 'Olá',
      message: 'Curta',
      gdprConsent: true,
      website: '',
    });
    expect(shortMsg.success).toBe(false);
  });

  it('valida tipo MIME e tamanho máximo de ficheiros carregados', () => {
    const validImg = new File(['abc'], 'foto.jpg', { type: 'image/jpeg' });
    expect(validateUploadFile(validImg).valid).toBe(true);

    const badMime = new File(['abc'], 'script.exe', { type: 'application/octet-stream' });
    expect(validateUploadFile(badMime).valid).toBe(false);

    const oversized = {
      name: 'grande.png',
      type: 'image/png',
      size: MAX_UPLOAD_SIZE_BYTES + 1,
    } as unknown as File;
    expect(validateUploadFile(oversized).valid).toBe(false);
  });
});
