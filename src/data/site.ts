export const BRAND = {
  name: 'ALMEIDA PLADUR',
  signature: 'Pladur & Remodelações — Saudável e Agradável',
  slogan: 'A arte de saber viver.',
  lema: 'Serviço personalizado, resultados garantidos.',
  promoter: 'Nandinho de Almeida',
  promoterRole: 'Promotor e Montador Especializado',
  location: 'Porto e Região Norte, Portugal',
  centralMessage:
    'Cada espaço tem potencial. A nossa missão é transformá-lo num ambiente mais funcional, confortável, moderno e agradável.',
  vision:
    'Transformar espaços em ambientes saudáveis, modernos e acolhedores, combinando estética, funcionalidade e conforto térmico e acústico.',
  mission:
    'Oferecer soluções de remodelação completas, utilizando tecnologia atual, materiais certificados pela União Europeia e mão-de-obra especializada.',
  valueProposition:
    'Oferecemos soluções integradas que combinam estética, funcionalidade e eficiência energética. Cada projeto é executado com rigor técnico, gestão precisa de prazos e acompanhamento contínuo, garantindo total satisfação do cliente.',
  logos: {
    stacked: '/brand/logo-stacked.svg',
    stackedDarkEmblem: '/brand/logo-stacked-dark-emblem.svg',
    stackedBlackWordmark: '/brand/logo-stacked-black-wordmark.svg',
    horizontal: '/brand/logo-horizontal.svg',
    favicon: '/favicon.svg',
  },
} as const;

export const CONTACTS = {
  phonePrimary: '+351 937 242 582',
  phonePrimaryHref: 'tel:+351937242582',
  whatsappPrimaryHref: 'https://wa.me/351937242582',
  phoneSecondary: '+351 935 776 512',
  phoneSecondaryHref: 'tel:+351935776512',
  whatsappSecondaryHref: 'https://wa.me/351935776512',
  email: 'almeidanandinho2012@gmail.com',
  emailHref: 'mailto:almeidanandinho2012@gmail.com',
  instagram: 'https://www.instagram.com/almeida_pladur/',
  instagramHandle: '@almeida_pladur',
  facebook: 'https://www.facebook.com/profile.php?id=61584375751847',
  tiktok: '',
  tiktokHandle: '@almeida_pladur',
  linkedin: '',
  linkedinHandle: 'ALMEIDA PLADUR',
} as const;

export const DEFAULT_WHATSAPP_MESSAGE =
  'Olá ALMEIDA PLADUR, gostaria de obter mais informações ou pedir um orçamento.';

export const DEFAULT_EMAIL_SUBJECT = 'Pedido de Orçamento — ALMEIDA PLADUR';

export function buildWhatsAppUrl(baseHref: string, message = DEFAULT_WHATSAPP_MESSAGE): string {
  const cleanBase = baseHref.split('?')[0];
  return `${cleanBase}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(
  baseHref: string,
  subject = DEFAULT_EMAIL_SUBJECT,
  body = DEFAULT_WHATSAPP_MESSAGE,
): string {
  const cleanBase = baseHref.split('?')[0];
  const params = new URLSearchParams({ subject, body });
  return `${cleanBase}?${params.toString().replace(/\+/g, '%20')}`;
}

export const NAV_LINKS = [
  { label: 'Sobre', to: '/sobre' },
  { label: 'Serviços', to: '/servicos' },
  { label: 'Projetos', to: '/projetos' },
  { label: 'Processo', to: '/processo' },
  { label: 'Qualidade', to: '/qualidade-e-seguranca' },
  { label: 'Contactos', to: '/contactos' },
] as const;

export const LEGAL_LINKS = [
  { label: 'Política de Privacidade', to: '/politica-de-privacidade' },
  { label: 'Política de Cookies', to: '/politica-de-cookies' },
  { label: 'Termos e Condições', to: '/termos-e-condicoes' },
] as const;

export const MANIFESTO_PILLARS = [
  {
    code: '01',
    title: 'Qualidade',
    description:
      'Sistemas de gesso cartonado, perfis galvanizados e isolamentos selecionados em conformidade com as normas europeias.',
  },
  {
    code: '02',
    title: 'Personalização',
    description:
      'Soluções desenhadas à medida de cada imóvel — habitação contemporânea, loja comercial ou reabilitação integral.',
  },
  {
    code: '03',
    title: 'Funcionalidade',
    description:
      'Otimização inteligente de áreas, integração técnica de iluminação LED, AVAC, águas e eletricidade em paredes e tetos.',
  },
  {
    code: '04',
    title: 'Conforto',
    description:
      'Ambientes saudáveis com desempenho térmico e acústico reforçado para maior bem-estar quotidiano e eficiência energética.',
  },
  {
    code: '05',
    title: 'Estética',
    description:
      'Superfícies contínuas com barramento rigoroso, sanca iluminada, nichos arquitetónicos e acabamento de pintura limpa.',
  },
  {
    code: '06',
    title: 'Confiança',
    description:
      'Orçamentos escritos claros, acompanhamento técnico contínuo e respeito escrupuloso pelos prazos combinados.',
  },
] as const;

export const WORK_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Primeiro Contacto',
    summary: 'Escuta inicial das necessidades, objetivos estéticos e localização do espaço.',
    detail:
      'Analisamos o seu pedido através do formulário online, telefone ou WhatsApp para compreender a tipologia do imóvel e o âmbito da intervenção.',
  },
  {
    step: '02',
    title: 'Avaliação Técnica',
    summary: 'Levantamento presencial no local e diagnóstico rigoroso das condições existentes.',
    detail:
      'Verificamos humidades, acústica, estrutura de suporte, passagens técnicas e requisitos das normas aplicáveis antes de propor qualquer solução.',
  },
  {
    step: '03',
    title: 'Orçamento Personalizado',
    summary: 'Proposta escrita transparente, discriminando sistemas, materiais e prazos.',
    detail:
      'Apresentamos uma proposta clara e sem surpresas, com especificação técnica dos sistemas a aplicar e condições contratuais.',
  },
  {
    step: '04',
    title: 'Planeamento',
    summary: 'Definição de cronograma, logística de obra e preparação protegida do espaço.',
    detail:
      'Organizamos as fases de execução, coordenação de materiais certificados UE e medidas obrigatórias de proteção e segurança em obra.',
  },
  {
    step: '05',
    title: 'Execução',
    summary: 'Montagem rigorosa de estruturas, isolamento, placas, barramento e acabamentos.',
    detail:
      'Acompanhamento contínuo em obra com controlo de nivelamento a laser, juntas armadas, tratamento de superfícies e gestão organizada de resíduos.',
  },
  {
    step: '06',
    title: 'Entrega e Acompanhamento',
    summary: 'Vistoria conjunta final, limpeza do espaço e garantia formal pós-obra.',
    detail:
      'Validamos cada detalhe consigo na entrega, garantindo funcionalidade, estética e apoio pós-obra nos termos legais aplicáveis.',
  },
] as const;

export const EN_STANDARDS = [
  {
    code: 'EN 13964',
    title: 'Tetos Suspensos',
    description: 'Requisitos de desempenho, estabilidade estrutural e métodos de ensaio para sistemas de tetos falsos.',
  },
  {
    code: 'EN 520',
    title: 'Placas de Gesso Cartonado',
    description: 'Especificações de qualidade, resistência mecânica e comportamento para placas de pladur (standard, hidrófugo, fogo).',
  },
  {
    code: 'EN 13162–13171',
    title: 'Isolamentos Térmicos',
    description: 'Normas europeias para produtos de isolamento térmico na construção civil (lã mineral e sistemas equivalentes).',
  },
  {
    code: 'EN ISO 717',
    title: 'Isolamento Acústico',
    description: 'Avaliação da atenuação sonora aérea e ao ruído de percussão em divisórias e tetos em edifícios.',
  },
  {
    code: 'EN 13501',
    title: 'Reação ao Fogo',
    description: 'Classificação europeia de desempenho ao fogo de materiais e elementos construtivos.',
  },
  {
    code: 'Diretiva 89/391/CEE',
    title: 'Segurança e Saúde no Trabalho',
    description: 'Aplicação obrigatória de EPI, prevenção de riscos profissionais e organização segura de estaleiro.',
  },
] as const;

export const QUALITY_PILLARS = [
  {
    title: 'Planeamento e Transparência',
    description: 'Diagnóstico detalhado antes da obra, orçamento escrito e cronograma definido sem surpresas.',
  },
  {
    title: 'Materiais Certificados UE',
    description: 'Utilização exclusiva de placas, perfis metálicos, massas e isolamentos conformes às normas EN.',
  },
  {
    title: 'Segurança no Trabalho',
    description: 'Cumprimento da Diretiva 89/391/CEE, equipamentos de proteção individual e prevenção ativa de riscos.',
  },
  {
    title: 'Organização de Obra',
    description: 'Proteção de pavimentos, caixilharias e zonas adjacentes durante toda a intervenção.',
  },
  {
    title: 'Gestão de Resíduos e Reciclagem',
    description: 'Separação responsável e encaminhamento adequado de resíduos de gesso e embalagens.',
  },
  {
    title: 'Controlo de Qualidade e Garantias',
    description: 'Inspeção rigorosa de juntas, nivelamento, pintura e garantia formal pós-obra segundo a lei portuguesa.',
  },
] as const;

export const QUOTE_STATUSES = [
  'Novo',
  'Em análise',
  'Visita agendada',
  'Orçamento em preparação',
  'Orçamento enviado',
  'Aceite',
  'Recusado',
  'Concluído',
] as const;

export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export const PROPERTY_TYPES = [
  'Apartamento',
  'Moradia',
  'Loja / Espaço Comercial',
  'Escritório',
  'Edifício / Condomínio',
  'Outro imóvel',
] as const;

export const TIMELINE_OPTIONS = [
  'Urgente (próximas 2 semanas)',
  'Dentro de 1 mês',
  '1 a 3 meses',
  'Planeamento / A definir',
] as const;
