export type GalleryCategory =
  | 'Tetos & Sancas'
  | 'Divisórias & Pladur'
  | 'Isolamento'
  | 'Sanitários & Glasroc'
  | 'Antes & Depois'
  | 'Interiores & Estudos';

export const GALLERY_CATEGORIES: readonly GalleryCategory[] = [
  'Tetos & Sancas',
  'Divisórias & Pladur',
  'Isolamento',
  'Sanitários & Glasroc',
  'Antes & Depois',
  'Interiores & Estudos',
] as const;

export type GalleryBadge =
  | 'Registo de obra'
  | 'Concluído'
  | 'Antes & Depois'
  | 'Referência de projeto';

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  category: GalleryCategory;
  badge: GalleryBadge;
  caption: string;
  projectSlug?: string;
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  // Sanitários & Glasroc
  {
    id: 'gal-sanitarios-01',
    src: '/media/sanitarios-01.jpg',
    title: 'Teto Falso em Caixotões Hidrófugos',
    category: 'Sanitários & Glasroc',
    badge: 'Registo de obra',
    caption: 'Zona sanitária comercial com teto em vigas hidrófugas e infraestruturas embutidas.',
    projectSlug: 'sanitarios-comerciais-marmore',
  },
  {
    id: 'gal-sanitarios-02',
    src: '/media/sanitarios-02.jpg',
    title: 'Grelha Arquitetónica & Pré-Instalação',
    category: 'Sanitários & Glasroc',
    badge: 'Registo de obra',
    caption: 'Teto hidrófugo preparado para calhas lineares acima de revestimento marmoreado.',
    projectSlug: 'sanitarios-comerciais-marmore',
  },
  {
    id: 'gal-sanitarios-03',
    src: '/media/sanitarios-03.jpg',
    title: 'Pormenor de Teto Técnico & Iluminação',
    category: 'Sanitários & Glasroc',
    badge: 'Registo de obra',
    caption: 'Barramento inicial de juntas em placas verdes resistentes à humidade.',
    projectSlug: 'sanitarios-comerciais-marmore',
  },
  {
    id: 'gal-sanitarios-04',
    src: '/media/sanitarios-04.jpg',
    title: 'Bateria de Louças Suspensas em Pladur',
    category: 'Sanitários & Glasroc',
    badge: 'Registo de obra',
    caption: 'Recortes milimétricos para ligações hidráulicas, AVAC e caixas elétricas.',
    projectSlug: 'sanitarios-comerciais-marmore',
  },
  {
    id: 'gal-sanitarios-05',
    src: '/media/sanitarios-05.jpg',
    title: 'Execução de Teto Rebaixado em Andaime',
    category: 'Sanitários & Glasroc',
    badge: 'Registo de obra',
    caption: 'Montagem e nivelamento a laser em instalações sanitárias comerciais.',
    projectSlug: 'sanitarios-comerciais-marmore',
  },
  {
    id: 'gal-glasroc-01',
    src: '/media/glasroc-01.jpg',
    title: 'Revestimento Técnico Glasroc X',
    category: 'Sanitários & Glasroc',
    badge: 'Registo de obra',
    caption: 'Placas de elevada resistência à humidade com nichos técnicos integrados.',
    projectSlug: 'sistema-glasroc-zonas-tecnicas',
  },
  {
    id: 'gal-glasroc-02',
    src: '/media/glasroc-02.jpg',
    title: 'Pala e Acessos em Sistema Glasroc',
    category: 'Sanitários & Glasroc',
    badge: 'Registo de obra',
    caption: 'Proteção de nicho de segurança e zonas técnicas em fachada coberta.',
    projectSlug: 'sistema-glasroc-zonas-tecnicas',
  },

  // Tetos & Sancas
  {
    id: 'gal-comercial-02',
    src: '/media/comercial-02.jpg',
    title: 'Estrutura Metálica Suspensa de Grande Vão',
    category: 'Tetos & Sancas',
    badge: 'Registo de obra',
    caption: 'Calibragem estrutural EN 13964 com vigas em pladur e reserva AVAC.',
    projectSlug: 'remodelacao-teto-espaco-comercial',
  },
  {
    id: 'gal-comercial-03',
    src: '/media/comercial-03.jpg',
    title: 'Teto Misto Contínuo & Modulado',
    category: 'Tetos & Sancas',
    badge: 'Registo de obra',
    caption: 'Transição entre sanca perimetral em pladur e painel registável central.',
    projectSlug: 'remodelacao-teto-espaco-comercial',
  },
  {
    id: 'gal-corredor-teto-01',
    src: '/media/corredor-teto-01.jpg',
    title: 'Teto Contínuo de Corredor com Calha Linear',
    category: 'Tetos & Sancas',
    badge: 'Registo de obra',
    caption: 'Tratamento de juntas em corredor longo preparado para luminária linear encastrada.',
    projectSlug: 'teto-corredor-e-revestimento-pilar',
  },
  {
    id: 'gal-teto-led-azul-01',
    src: '/media/teto-led-azul-01.jpg',
    title: 'Teto Decorativo em Ilha & Sanca LED',
    category: 'Tetos & Sancas',
    badge: 'Concluído',
    caption: 'Rebaixamento geométrico de dois níveis com focos e iluminação indireta LED.',
    projectSlug: 'teto-falso-sanca-led-azul',
  },
  {
    id: 'gal-moradia-04',
    src: '/media/moradia-04.jpg',
    title: 'Caixa Técnica em Teto para Climatização',
    category: 'Tetos & Sancas',
    badge: 'Registo de obra',
    caption: 'Envolvente em placa hidrófuga e arco estrutural para unidade AVAC encastrada.',
    projectSlug: 'reabilitacao-integral-moradia-isolamento',
  },
  {
    id: 'gal-moradia-07',
    src: '/media/moradia-07-exaustor.jpg',
    title: 'Sanca Técnica para Exaustor de Teto',
    category: 'Tetos & Sancas',
    badge: 'Registo de obra',
    caption: 'Estrutura rebaixada em placa hidrófuga com integração de conduta de extração.',
    projectSlug: 'reabilitacao-integral-moradia-isolamento',
  },

  // Divisórias & Pladur
  {
    id: 'gal-comercial-01',
    src: '/media/comercial-01.jpg',
    title: 'Divisória Curva em Perfis Galvanizados',
    category: 'Divisórias & Pladur',
    badge: 'Registo de obra',
    caption: 'Estrutura metálica curva e isolamento interior para espaço comercial amplo.',
    projectSlug: 'remodelacao-teto-espaco-comercial',
  },
  {
    id: 'gal-pilar-hidrofugo-01',
    src: '/media/pilar-hidrofugo-01.jpg',
    title: 'Forra de Pilar & Prumada Hidrófuga',
    category: 'Divisórias & Pladur',
    badge: 'Registo de obra',
    caption: 'Revestimento aprumado de pilar estrutural com placa verde resistente à humidade.',
    projectSlug: 'teto-corredor-e-revestimento-pilar',
  },
  {
    id: 'gal-porta-correr-01',
    src: '/media/porta-correr-01.jpg',
    title: 'Cassete de Porta de Correr com Lã Mineral',
    category: 'Divisórias & Pladur',
    badge: 'Registo de obra',
    caption: 'Integração da cassete metálica em parede interior com isolamento acústico.',
    projectSlug: 'divisoria-acustica-porta-correr-embutida',
  },
  {
    id: 'gal-porta-correr-02',
    src: '/media/porta-correr-02.jpg',
    title: 'Estrutura Interior Reforçada para Cassete',
    category: 'Divisórias & Pladur',
    badge: 'Registo de obra',
    caption: 'Alinhamento metálico e preenchimento integral de cavidade antes do fecho.',
    projectSlug: 'divisoria-acustica-porta-correr-embutida',
  },
  {
    id: 'gal-porta-correr-03',
    src: '/media/porta-correr-03.jpg',
    title: 'Fecho de Divisória com Placa Hidrófuga',
    category: 'Divisórias & Pladur',
    badge: 'Registo de obra',
    caption: 'Aplicação final de placas junto à abertura da porta deslizante oculta.',
    projectSlug: 'divisoria-acustica-porta-correr-embutida',
  },
  {
    id: 'gal-moradia-05',
    src: '/media/moradia-05.jpg',
    title: 'Teto Contínuo & Divisórias em Reabilitação',
    category: 'Divisórias & Pladur',
    badge: 'Registo de obra',
    caption: 'Placas hidrófugas aplicadas com reservas elétricas já posicionadas.',
    projectSlug: 'reabilitacao-integral-moradia-isolamento',
  },
  {
    id: 'gal-moradia-06',
    src: '/media/moradia-06.jpg',
    title: 'Preenchimento para Exaustão & Iluminação',
    category: 'Divisórias & Pladur',
    badge: 'Registo de obra',
    caption: 'Preparação do plano de teto e arco lateral em obra residencial.',
    projectSlug: 'reabilitacao-integral-moradia-isolamento',
  },

  // Isolamento
  {
    id: 'gal-moradia-01',
    src: '/media/moradia-01.jpg',
    title: 'Trasdosado Perimetral com Lã de Rocha',
    category: 'Isolamento',
    badge: 'Registo de obra',
    caption: 'Preenchimento térmico e acústico completo entre montantes galvanizados.',
    projectSlug: 'reabilitacao-integral-moradia-isolamento',
  },
  {
    id: 'gal-moradia-02',
    src: '/media/moradia-02.jpg',
    title: 'Armadura de Teto & Isolamento Superior',
    category: 'Isolamento',
    badge: 'Registo de obra',
    caption: 'Montagem de perfilaria metálica contínua e manta mineral sob laje.',
    projectSlug: 'reabilitacao-integral-moradia-isolamento',
  },
  {
    id: 'gal-moradia-03',
    src: '/media/moradia-03.jpg',
    title: 'Rede Elétrica Oculta & Isolamento Térmico',
    category: 'Isolamento',
    badge: 'Registo de obra',
    caption: 'Passagem técnica de cablagem e manta isolante antes do fecho em placa.',
    projectSlug: 'reabilitacao-integral-moradia-isolamento',
  },
  {
    id: 'gal-moradia-08',
    src: '/media/moradia-08-vao-antes.jpg',
    title: 'Vão Exterior com Lã Mineral Aplicada',
    category: 'Isolamento',
    badge: 'Registo de obra',
    caption: 'Fase de isolamento térmico e acústico ao redor de vão exterior.',
    projectSlug: 'reabilitacao-integral-moradia-isolamento',
  },
  {
    id: 'gal-moradia-09',
    src: '/media/moradia-09-vao-depois.jpg',
    title: 'Fecho de Vão em Placa Hidrófuga',
    category: 'Isolamento',
    badge: 'Registo de obra',
    caption: 'Paramento fechado em placa verde pronto para barramento e acabamento.',
    projectSlug: 'reabilitacao-integral-moradia-isolamento',
  },

  // Antes & Depois
  {
    id: 'gal-ba-apartamento-arco',
    src: '/media/ba-apartamento-arco.jpg',
    title: 'Transformação de Apartamento & Arco Aberto',
    category: 'Antes & Depois',
    badge: 'Antes & Depois',
    caption: 'Redistribuição espacial entre sala e cozinha com novo arco em pladur e teto contínuo.',
  },
  {
    id: 'gal-ba-sala-led-depois',
    src: '/media/ba-sala-led-depois.jpg',
    title: 'Sala com Teto Falso & Sanca LED Indireta',
    category: 'Antes & Depois',
    badge: 'Antes & Depois',
    caption: 'Resultado final após fechamento de teto falso com fita LED quente contínua.',
  },
  {
    id: 'gal-ba-cozinha-depois',
    src: '/media/ba-cozinha-depois.jpg',
    title: 'Cozinha Renovada com Teto Liso Contínuo',
    category: 'Antes & Depois',
    badge: 'Antes & Depois',
    caption: 'Remodelação completa com superfícies lisas e iluminação linear sob móveis.',
  },
  {
    id: 'gal-ba-remodelacao-depois',
    src: '/media/ba-remodelacao-depois.jpg',
    title: 'Sala & Cozinha Aberta — Ambiente Finalizado',
    category: 'Antes & Depois',
    badge: 'Antes & Depois',
    caption: 'Integração moderna com iluminação suspensa e teto rebaixado.',
  },

  // Interiores & Estudos
  {
    id: 'gal-promotor-nandinho',
    src: '/media/promotor-nandinho.jpg',
    title: 'Nandinho de Almeida — Em Obra',
    category: 'Interiores & Estudos',
    badge: 'Registo de obra',
    caption: 'Promotor e montador especializado em execução de sistemas em pladur no Porto e Região Norte.',
  },
  {
    id: 'gal-sala-lareira-01',
    src: '/media/sala-lareira-01.jpg',
    title: 'Parede de Sala com Lareira & Nichos LED',
    category: 'Interiores & Estudos',
    badge: 'Concluído',
    caption: 'Móvel arquitetónico em gesso cartonado com nichos retroiluminados e ripado.',
    projectSlug: 'sala-estar-lareira-nichos-iluminados',
  },
  {
    id: 'gal-hero-living',
    src: '/media/hero-living.jpg',
    title: 'Sala Contemporânea com Teto Contínuo',
    category: 'Interiores & Estudos',
    badge: 'Referência de projeto',
    caption: 'Conceito de amplitude luminosa, linhas limpas e integração em gesso cartonado.',
  },
  {
    id: 'gal-estudo-peninsula-01',
    src: '/media/estudo-peninsula-01.jpg',
    title: 'Estudo de Conceito — Península com Ripado em Pladur',
    category: 'Interiores & Estudos',
    badge: 'Referência de projeto',
    caption: 'Modelação interior de balcão em pladur, ripado vertical e teto saliente com luminárias.',
  },
  {
    id: 'gal-estudo-peninsula-02',
    src: '/media/estudo-peninsula-02.jpg',
    title: 'Alçado Técnico Cotado — Península & Cozinha',
    category: 'Interiores & Estudos',
    badge: 'Referência de projeto',
    caption: 'Estudo dimensional para execução rigorosa em obra (alturas, vãos e apoios).',
  },
  {
    id: 'gal-srv-tetos',
    src: '/media/service-tetos.jpg',
    title: 'Referência — Tetos Falsos & Sancas LED',
    category: 'Interiores & Estudos',
    badge: 'Referência de projeto',
    caption: 'Ilustração de serviço: iluminação perimetral em sanca sem arestas visíveis.',
  },
  {
    id: 'gal-srv-divisorias',
    src: '/media/service-divisorias.jpg',
    title: 'Referência — Divisórias & Nichos em Pladur',
    category: 'Interiores & Estudos',
    badge: 'Referência de projeto',
    caption: 'Ilustração de serviço: paredes divisórias com aproveitamento estético e técnico.',
  },
  {
    id: 'gal-srv-isolamento',
    src: '/media/service-isolamento.jpg',
    title: 'Referência — Isolamento Térmico & Acústico',
    category: 'Interiores & Estudos',
    badge: 'Referência de projeto',
    caption: 'Ilustração de serviço: sistema com lã mineral para conforto energético e sonoro.',
  },
  {
    id: 'gal-srv-barramento',
    src: '/media/service-barramento.jpg',
    title: 'Referência — Barramento & Preparação Q4',
    category: 'Interiores & Estudos',
    badge: 'Referência de projeto',
    caption: 'Ilustração de serviço: tratamento de juntas e uniformização de superfícies.',
  },
  {
    id: 'gal-srv-pintura',
    src: '/media/service-pintura.jpg',
    title: 'Referência — Acabamentos & Pintura Limpa',
    category: 'Interiores & Estudos',
    badge: 'Referência de projeto',
    caption: 'Ilustração de serviço: acabamento final liso e lavável para habitação ou loja.',
  },
  {
    id: 'gal-srv-decoracao',
    src: '/media/service-decoracao.jpg',
    title: 'Referência — Decoração Interna Personalizada',
    category: 'Interiores & Estudos',
    badge: 'Referência de projeto',
    caption: 'Ilustração de serviço: soluções decorativas à medida com iluminação integrada.',
  },
];

export interface SocialVideoItem {
  id: string;
  platform: 'instagram';
  title: string;
  label: string;
  publishedLabel: string;
  url: string;
  embedUrl: string;
  posterImage: string;
}

export const SOCIAL_VIDEOS: SocialVideoItem[] = [
  {
    id: 'ig-reel-DekoNQRspm0',
    platform: 'instagram',
    title: 'Vídeo em Destaque — Iluminação & Pladur',
    label: 'Reel Instagram · @almeida_pladur',
    publishedLabel: '16 out 2026',
    url: 'https://www.instagram.com/almeida_pladur/reel/DekoNQRspm0/',
    embedUrl: 'https://www.instagram.com/reel/DekoNQRspm0/embed/',
    posterImage: '/media/service-tetos.jpg',
  },
  {
    id: 'ig-reel-DehH0V7oFNw',
    platform: 'instagram',
    title: 'Vídeo em Destaque — Detalhes de Execução',
    label: 'Reel Instagram · @almeida_pladur',
    publishedLabel: '15 out 2026',
    url: 'https://www.instagram.com/almeida_pladur/reel/DehH0V7oFNw/',
    embedUrl: 'https://www.instagram.com/reel/DehH0V7oFNw/embed/',
    posterImage: '/media/moradia-01.jpg',
  },
  {
    id: 'ig-reel-Dd3j0RBMHsj',
    platform: 'instagram',
    title: 'Vídeo em Destaque — Montagem em Obra',
    label: 'Reel Instagram · @almeida_pladur',
    publishedLabel: '29 set 2026',
    url: 'https://www.instagram.com/almeida_pladur/reel/Dd3j0RBMHsj/',
    embedUrl: 'https://www.instagram.com/reel/Dd3j0RBMHsj/embed/',
    posterImage: '/media/sanitarios-01.jpg',
  },
];
