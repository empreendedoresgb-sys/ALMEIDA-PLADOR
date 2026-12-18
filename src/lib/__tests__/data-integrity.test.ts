import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BRAND, CONTACTS, QUOTE_STATUSES, WORK_PROCESS_STEPS } from '../../data/site';
import { SERVICES } from '../../data/services';
import { BEFORE_AFTER_PAIRS, PROJECT_CATEGORIES, PROJECTS } from '../../data/projects';
import { GALLERY_CATEGORIES, GALLERY_PHOTOS, SOCIAL_VIDEOS } from '../../data/gallery';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

function assertPublicAssetExists(webPath: string) {
  const rel = webPath.replace(/^\//, '');
  const full = path.join(PUBLIC_DIR, rel);
  expect(fs.existsSync(full), `Missing asset on disk: ${full}`).toBe(true);
  const stat = fs.statSync(full);
  expect(stat.size, `Empty asset on disk: ${full}`).toBeGreaterThan(0);
}

describe('Integridade de Dados, Identidade Oficial e Ficheiros em Disco', () => {
  it('mantém exatamente 6 serviços e 6 etapas de processo sem emails inválidos', () => {
    expect(SERVICES.length).toBe(6);
    expect(WORK_PROCESS_STEPS.length).toBe(6);
    expect(QUOTE_STATUSES.length).toBe(8);
    expect(CONTACTS.email).toBe('almeidanandinho2012@gmail.com');
    expect(CONTACTS.email).not.toContain('gmial');
  });

  it('cobre todas as 6 categorias de projeto e não tem slugs duplicados', () => {
    const slugs = PROJECTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const cat of PROJECT_CATEGORIES) {
      const hasMatch = PROJECTS.some((p) => p.category === cat || p.tags.includes(cat));
      expect(hasMatch, `Category missing from projects: ${cat}`).toBe(true);
    }
  });

  it('verifica que todos os logótipos, fotografias e vídeo existem em public/', () => {
    Object.values(BRAND.logos).forEach(assertPublicAssetExists);
    SERVICES.forEach((s) => assertPublicAssetExists(s.image));
    PROJECTS.forEach((p) => {
      assertPublicAssetExists(p.coverImage);
      p.gallery.forEach(assertPublicAssetExists);
    });
    BEFORE_AFTER_PAIRS.forEach((pair) => {
      assertPublicAssetExists(pair.beforeImage);
      assertPublicAssetExists(pair.afterImage);
    });
    assertPublicAssetExists('/media/almeida-showcase.mp4');
    assertPublicAssetExists('/media/almeida-showcase-poster.jpg');
    assertPublicAssetExists('/media/promotor-nandinho.jpg');
  });

  it('valida galeria completa, pares Antes/Depois, vídeos Instagram e links sociais', () => {
    expect(PROJECTS.length).toBe(8);
    expect(BEFORE_AFTER_PAIRS.length).toBe(6);
    expect(CONTACTS.instagram).toBe('https://www.instagram.com/almeida_pladur/');
    expect(CONTACTS.facebook).toBe('https://www.facebook.com/profile.php?id=61584375751847');

    const galleryIds = GALLERY_PHOTOS.map((g) => g.id);
    expect(new Set(galleryIds).size).toBe(galleryIds.length);
    for (const cat of GALLERY_CATEGORIES) {
      expect(GALLERY_PHOTOS.some((p) => p.category === cat), `Empty gallery category: ${cat}`).toBe(true);
    }
    GALLERY_PHOTOS.forEach((p) => assertPublicAssetExists(p.src));

    expect(SOCIAL_VIDEOS.length).toBe(3);
    for (const v of SOCIAL_VIDEOS) {
      expect(v.url.startsWith('https://www.instagram.com/almeida_pladur/reel/')).toBe(true);
      expect(v.embedUrl.startsWith('https://www.instagram.com/reel/')).toBe(true);
      assertPublicAssetExists(v.posterImage);
    }
  });
});
