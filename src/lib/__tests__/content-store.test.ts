import { describe, expect, it } from 'vitest';
import { MAX_CMS_IMAGE_BYTES, sanitizeSvgText, validateCmsImageFile } from '../imageUpload';
import {
  loadOverrides,
  parseBackupJson,
  resetOverrides,
  resolveSiteContent,
  saveOverrides,
  serializeBackup,
} from '../../services/contentStore';

describe('CMS Image Validation, SVG Sanitization & Override Store', () => {
  it('valida ficheiros de imagem para o editor CMS', () => {
    expect(validateCmsImageFile({ name: 'foto.jpg', type: 'image/jpeg', size: 1024 }).valid).toBe(true);
    expect(validateCmsImageFile({ name: 'logo.svg', type: 'image/svg+xml', size: 512 }, false).valid).toBe(false);
    expect(validateCmsImageFile({ name: 'logo.svg', type: 'image/svg+xml', size: 512 }, true).valid).toBe(true);
    expect(
      validateCmsImageFile({ name: 'enorme.png', type: 'image/png', size: MAX_CMS_IMAGE_BYTES + 1 }).valid,
    ).toBe(false);
    expect(validateCmsImageFile({ name: 'vazio.png', type: 'image/png', size: 0 }).valid).toBe(false);
  });

  it('rejeita SVGs com scripts ou eventos inline e aceita SVGs limpos', () => {
    expect(sanitizeSvgText('<svg viewBox="0 0 10 10"><rect width="10" height="10"/></svg>').safe).toBe(true);
    expect(sanitizeSvgText('<svg><script>alert(1)</script></svg>').safe).toBe(false);
    expect(sanitizeSvgText('<svg onload="alert(1)"></svg>').safe).toBe(false);
    expect(sanitizeSvgText('<svg><a href="javascript:alert(1)"></a></svg>').safe).toBe(false);
  });

  it('resolve overrides de logótipo, marca, contactos derivados, hero e serviços', () => {
    const resolved = resolveSiteContent({
      logos: { horizontal: 'data:image/png;base64,ABC' },
      brand: { slogan: 'Novo Slogan Teste', location: 'Braga, Portugal' },
      contacts: { phonePrimary: '+351 911 222 333', email: 'novo@almeidapladur.pt' },
      copy: { manifestoTitle: 'Novo Manifesto' },
      heroSlides: { 0: { subtitle: 'Subtítulo atualizado' } },
      serviceOverrides: {
        'tetos-falsos': { title: 'Tetos LED Premium' },
      },
      beforeAfterOverrides: {
        'ba-teto-led': { subtitle: 'Transformação personalizada' },
      },
    });

    expect(resolved.logos.horizontal).toBe('data:image/png;base64,ABC');
    expect(resolved.logos.isHorizontalCustom).toBe(true);
    expect(resolved.logos.isStackedCustom).toBe(false);
    expect(resolved.brand.slogan).toBe('Novo Slogan Teste');
    expect(resolved.brand.location).toBe('Braga, Portugal');
    expect(resolved.contacts.phonePrimaryHref).toBe('tel:+351911222333');
    expect(resolved.contacts.whatsappPrimaryHref).toBe('https://wa.me/351911222333');
    expect(resolved.contacts.emailHref).toBe('mailto:novo@almeidapladur.pt');
    expect(resolved.copy.manifestoTitle).toBe('Novo Manifesto');
    expect(resolved.heroSlides[0].subtitle).toBe('Subtítulo atualizado');
    expect(resolved.services.find((s) => s.id === 'tetos-falsos')?.title).toBe('Tetos LED Premium');
    expect(resolved.beforeAfter.find((b) => b.id === 'ba-teto-led')?.subtitle).toBe(
      'Transformação personalizada',
    );
  });

  it('guarda, carrega, exporta, importa e restaura overrides em JSON', () => {
    resetOverrides();
    expect(loadOverrides()).toEqual({});

    const sample = {
      brand: { slogan: 'Slogan Guardado' },
      copy: { ctaTitle: 'Novo CTA' },
    };
    const saveRes = saveOverrides(sample);
    expect(saveRes.ok).toBe(true);
    expect(loadOverrides()).toEqual(sample);

    const backupJson = serializeBackup(sample);
    const parsed = parseBackupJson(backupJson);
    expect(parsed).toEqual(sample);

    expect(() => parseBackupJson('not json')).toThrow();

    resetOverrides();
    expect(loadOverrides()).toEqual({});
  });
});
