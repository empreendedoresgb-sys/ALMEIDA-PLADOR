import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BRAND, CONTACTS, QUOTE_STATUSES, WORK_PROCESS_STEPS } from '../../data/site';
import { SERVICES } from '../../data/services';
import { BEFORE_AFTER_PAIRS, PROJECT_CATEGORIES, PROJECTS } from '../../data/projects';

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
  });
});
