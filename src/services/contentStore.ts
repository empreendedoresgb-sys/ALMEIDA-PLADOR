import { z } from 'zod';
import { BRAND, CONTACTS } from '../data/site';
import { SERVICES, type ServiceItem } from '../data/services';
import { BEFORE_AFTER_PAIRS, PROJECTS, type BeforeAfterPair, type ProjectItem } from '../data/projects';

export interface HeroSlideData {
  id: number;
  headlineLines: string[];
  subtitle: string;
  captionTitle: string;
  captionDesc: string;
  image: string;
  thumbLabel: string;
}

export const DEFAULT_HERO_SLIDES: HeroSlideData[] = [
  {
    id: 0,
    headlineLines: ['TRANSFORMAMOS', 'ESPAÇOS'],
    subtitle: 'Pladur, remodelações e design de interiores, com atenção a cada detalhe.',
    captionTitle: 'Interiores Contemporâneos',
    captionDesc: 'Tetos falsos, sancas LED e superfícies contínuas desenhadas à medida.',
    image: '/media/hero-living.jpg',
    thumbLabel: 'Interiores & Tetos LED',
  },
  {
    id: 1,
    headlineLines: ['NOVAS FORMAS', 'DE VIVER'],
    subtitle: 'Conforto térmico, isolamento acústico e materiais certificados na União Europeia.',
    captionTitle: 'Tetos & Iluminação',
    captionDesc: 'Precisão geométrica em gesso cartonado com luz indireta integrada.',
    image: '/media/service-tetos.jpg',
    thumbLabel: 'Sancas & Rebaixamentos',
  },
  {
    id: 2,
    headlineLines: ['RIGOR TÉCNICO', 'EM CADA OBRA'],
    subtitle: 'Serviço personalizado no Porto e Região Norte, com acompanhamento contínuo.',
    captionTitle: 'Divisórias & Nichos',
    captionDesc: 'Aproveitamento inteligente do espaço com isolamento certificado.',
    image: '/media/service-divisorias.jpg',
    thumbLabel: 'Divisórias em Pladur',
  },
];

export const DEFAULT_COPY = {
  heroBadge: 'ALMEIDA PLADUR · A ARTE DE SABER VIVER',
  heroPrimaryCta: 'SOLICITAR ORÇAMENTO',
  heroSecondaryCta: 'DESCOBRIR PROJETOS',
  manifestoEyebrow: 'Manifesto ALMEIDA PLADUR',
  manifestoTitle: 'A qualidade de um espaço transforma a forma como vivemos.',
  aboutEyebrow: 'Sobre a Empresa',
  aboutPhoto: '/media/promotor-nandinho.jpg',
  servicesEyebrow: 'Especialidades Técnicas',
  servicesTitle: 'Soluções completas em pladur, isolamento e acabamentos.',
  projectsEyebrow: 'Portefólio de Trabalhos Reais',
  projectsTitle: 'Projetos executados e registos em obra.',
  ctaEyebrow: 'Orçamento Personalizado · Sem Surpresas',
  ctaTitle: 'Tem um projeto de pladur ou remodelação no Porto e Região Norte?',
  ctaDescription:
    'Submeta os detalhes do seu espaço e receba uma avaliação técnica rigorosa e proposta escrita personalizada — sem automatismos cegos nem custos ocultos.',
};

export interface SiteContentOverrides {
  logos?: {
    horizontal?: string;
    stacked?: string;
  };
  brand?: {
    name?: string;
    signature?: string;
    slogan?: string;
    lema?: string;
    promoter?: string;
    location?: string;
    centralMessage?: string;
    vision?: string;
    mission?: string;
  };
  contacts?: {
    phonePrimary?: string;
    phoneSecondary?: string;
    email?: string;
    instagram?: string;
    instagramHandle?: string;
    facebook?: string;
    tiktok?: string;
    tiktokHandle?: string;
    linkedin?: string;
    linkedinHandle?: string;
  };
  copy?: Partial<typeof DEFAULT_COPY>;
  heroSlides?: Record<number, Partial<HeroSlideData>>;
  serviceOverrides?: Record<string, Partial<Pick<ServiceItem, 'title' | 'shortTitle' | 'summary' | 'description' | 'image' | 'technicalDetail'>>>;
  beforeAfterOverrides?: Record<string, Partial<Pick<BeforeAfterPair, 'title' | 'subtitle' | 'beforeImage' | 'afterImage' | 'notes'>>>;
  projectOverrides?: Record<string, Partial<Pick<ProjectItem, 'title' | 'summary' | 'description' | 'coverImage' | 'locationLabel'>>>;
  hiddenProjectIds?: string[];
}

export interface ResolvedSiteContent {
  logos: {
    horizontal: string;
    stacked: string;
    isHorizontalCustom: boolean;
    isStackedCustom: boolean;
  };
  brand: {
    name: string;
    signature: string;
    slogan: string;
    lema: string;
    promoter: string;
    promoterRole: string;
    location: string;
    centralMessage: string;
    vision: string;
    mission: string;
    valueProposition: string;
  };
  contacts: {
    phonePrimary: string;
    phonePrimaryHref: string;
    whatsappPrimaryHref: string;
    phoneSecondary: string;
    phoneSecondaryHref: string;
    whatsappSecondaryHref: string;
    email: string;
    emailHref: string;
    instagram: string;
    instagramHandle: string;
    facebook: string;
    tiktok: string;
    tiktokHandle: string;
    linkedin: string;
    linkedinHandle: string;
  };
  copy: typeof DEFAULT_COPY;
  heroSlides: HeroSlideData[];
  services: ServiceItem[];
  beforeAfter: BeforeAfterPair[];
  projects: ProjectItem[];
}

const CMS_STORAGE_KEY = 'ap_cms_overrides_v1';
const memoryMap = new Map<string, string>();

const overridesSchema = z.object({
  logos: z
    .object({
      horizontal: z.string().optional(),
      stacked: z.string().optional(),
    })
    .optional(),
  brand: z
    .object({
      name: z.string().optional(),
      signature: z.string().optional(),
      slogan: z.string().optional(),
      lema: z.string().optional(),
      promoter: z.string().optional(),
      location: z.string().optional(),
      centralMessage: z.string().optional(),
      vision: z.string().optional(),
      mission: z.string().optional(),
    })
    .optional(),
  contacts: z
    .object({
      phonePrimary: z.string().optional(),
      phoneSecondary: z.string().optional(),
      email: z.string().optional(),
      instagram: z.string().optional(),
      instagramHandle: z.string().optional(),
      facebook: z.string().optional(),
      tiktok: z.string().optional(),
      tiktokHandle: z.string().optional(),
      linkedin: z.string().optional(),
      linkedinHandle: z.string().optional(),
    })
    .optional(),
  copy: z.record(z.string()).optional(),
  heroSlides: z.record(z.any()).optional(),
  serviceOverrides: z.record(z.any()).optional(),
  beforeAfterOverrides: z.record(z.any()).optional(),
  projectOverrides: z.record(z.any()).optional(),
  hiddenProjectIds: z.array(z.string()).optional(),
});

function cleanDigits(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

function waDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function loadOverrides(): SiteContentOverrides {
  try {
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(CMS_STORAGE_KEY)
        : memoryMap.get(CMS_STORAGE_KEY) ?? null;
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SiteContentOverrides;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveOverrides(
  overrides: SiteContentOverrides,
): { ok: true } | { ok: false; error: string } {
  const serialized = JSON.stringify(overrides);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CMS_STORAGE_KEY, serialized);
    } else {
      memoryMap.set(CMS_STORAGE_KEY, serialized);
    }
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);
    return {
      ok: false,
      error: isQuota
        ? 'Limite de armazenamento do navegador atingido. Remova ou reduza imagens personalizadas, ou exporte um backup.'
        : 'Não foi possível guardar as alterações no navegador.',
    };
  }
}

export function resetOverrides(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(CMS_STORAGE_KEY);
    } else {
      memoryMap.delete(CMS_STORAGE_KEY);
    }
  } catch {
    memoryMap.delete(CMS_STORAGE_KEY);
  }
}

export function estimateStorageUsageBytes(): number {
  try {
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(CMS_STORAGE_KEY)
        : memoryMap.get(CMS_STORAGE_KEY);
    return raw ? new Blob([raw]).size : 0;
  } catch {
    return 0;
  }
}

export function resolveSiteContent(
  overrides: SiteContentOverrides,
  customProjects: ProjectItem[] = [],
): ResolvedSiteContent {
  const phonePrimary = overrides.contacts?.phonePrimary?.trim() || CONTACTS.phonePrimary;
  const phoneSecondary = overrides.contacts?.phoneSecondary?.trim() || CONTACTS.phoneSecondary;
  const email = overrides.contacts?.email?.trim() || CONTACTS.email;

  const hidden = new Set(overrides.hiddenProjectIds ?? []);
  const combinedProjects = [...customProjects, ...PROJECTS]
    .filter((p) => !hidden.has(p.id))
    .map((p) => {
      const ov = overrides.projectOverrides?.[p.id];
      return ov ? { ...p, ...ov } : p;
    });

  return {
    logos: {
      horizontal: overrides.logos?.horizontal || BRAND.logos.horizontal,
      stacked: overrides.logos?.stacked || BRAND.logos.stacked,
      isHorizontalCustom: Boolean(overrides.logos?.horizontal),
      isStackedCustom: Boolean(overrides.logos?.stacked),
    },
    brand: {
      name: overrides.brand?.name?.trim() || BRAND.name,
      signature: overrides.brand?.signature?.trim() || BRAND.signature,
      slogan: overrides.brand?.slogan?.trim() || BRAND.slogan,
      lema: overrides.brand?.lema?.trim() || BRAND.lema,
      promoter: overrides.brand?.promoter?.trim() || BRAND.promoter,
      promoterRole: BRAND.promoterRole,
      location: overrides.brand?.location?.trim() || BRAND.location,
      centralMessage: overrides.brand?.centralMessage?.trim() || BRAND.centralMessage,
      vision: overrides.brand?.vision?.trim() || BRAND.vision,
      mission: overrides.brand?.mission?.trim() || BRAND.mission,
      valueProposition: BRAND.valueProposition,
    },
    contacts: {
      phonePrimary,
      phonePrimaryHref: `tel:${cleanDigits(phonePrimary)}`,
      whatsappPrimaryHref: `https://wa.me/${waDigits(phonePrimary)}`,
      phoneSecondary,
      phoneSecondaryHref: `tel:${cleanDigits(phoneSecondary)}`,
      whatsappSecondaryHref: `https://wa.me/${waDigits(phoneSecondary)}`,
      email,
      emailHref: `mailto:${email}`,
      instagram: overrides.contacts?.instagram?.trim() || CONTACTS.instagram,
      instagramHandle: overrides.contacts?.instagramHandle?.trim() || CONTACTS.instagramHandle,
      facebook: overrides.contacts?.facebook?.trim() || CONTACTS.facebook,
      tiktok: overrides.contacts?.tiktok?.trim() || CONTACTS.tiktok,
      tiktokHandle: overrides.contacts?.tiktokHandle?.trim() || CONTACTS.tiktokHandle,
      linkedin: overrides.contacts?.linkedin?.trim() || CONTACTS.linkedin,
      linkedinHandle: overrides.contacts?.linkedinHandle?.trim() || CONTACTS.linkedinHandle,
    },
    copy: {
      ...DEFAULT_COPY,
      ...(overrides.copy ?? {}),
    },
    heroSlides: DEFAULT_HERO_SLIDES.map((slide) => ({
      ...slide,
      ...(overrides.heroSlides?.[slide.id] ?? {}),
    })),
    services: SERVICES.map((srv) => ({
      ...srv,
      ...(overrides.serviceOverrides?.[srv.id] ?? {}),
    })),
    beforeAfter: BEFORE_AFTER_PAIRS.map((pair) => ({
      ...pair,
      ...(overrides.beforeAfterOverrides?.[pair.id] ?? {}),
    })),
    projects: combinedProjects,
  };
}

export function serializeBackup(overrides: SiteContentOverrides): string {
  return JSON.stringify(
    {
      schema: 'almeida-pladur-cms-backup-v1',
      exportedAt: new Date().toISOString(),
      overrides,
    },
    null,
    2,
  );
}

export function parseBackupJson(raw: string): SiteContentOverrides {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('O ficheiro selecionado não é um JSON válido.');
  }

  const candidate =
    parsed && typeof parsed === 'object' && 'overrides' in parsed
      ? (parsed as { overrides: unknown }).overrides
      : parsed;

  const validated = overridesSchema.safeParse(candidate);
  if (!validated.success) {
    throw new Error('A estrutura do ficheiro de backup não é compatível com o site.');
  }
  return validated.data as SiteContentOverrides;
}
