export type ProjectCategory =
  | 'Residencial'
  | 'Comercial'
  | 'Remodelações'
  | 'Obras novas'
  | 'Interiores'
  | 'Tetos e divisórias';

export const PROJECT_CATEGORIES: readonly ProjectCategory[] = [
  'Residencial',
  'Comercial',
  'Remodelações',
  'Obras novas',
  'Interiores',
  'Tetos e divisórias',
] as const;

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  tags: ProjectCategory[];
  stage: 'Registo de obra' | 'Concluído';
  locationLabel: string;
  summary: string;
  description: string;
  servicesUsed: string[];
  technicalHighlights: string[];
  coverImage: string;
  gallery: string[];
  imageKind: 'real';
  featured: boolean;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'proj-sanitarios-marmore',
    slug: 'sanitarios-comerciais-marmore',
    title: 'Instalações Sanitárias Comerciais em Pladur Hidrófugo',
    category: 'Comercial',
    tags: ['Comercial', 'Obras novas', 'Tetos e divisórias'],
    stage: 'Registo de obra',
    locationLabel: 'Região Norte, Portugal',
    summary:
      'Estruturação completa de zona sanitária comercial com placas hidrófugas, tetos rebaixados em caixotões e infraestruturas embutidas.',
    description:
      'Execução técnica de paredes técnicas para louças suspensas com recorte milimétrico para descargas, ligações hidráulicas e elétricas, conjugada com teto falso hidrófugo em vigas arquitetónicas e pré-instalação de iluminação.',
    servicesUsed: [
      'Divisórias em Pladur',
      'Tetos falsos e rebaixados',
      'Barramento e preparação de superfícies',
    ],
    technicalHighlights: [
      'Placa hidrófuga de elevada resistência à humidade (EN 520)',
      'Estrutura reforçada para suporte de sanitários suspensos',
      'Teto falso em grelha arquitectónica preparada para luminárias lineares',
    ],
    coverImage: '/media/sanitarios-01.jpg',
    gallery: [
      '/media/sanitarios-01.jpg',
      '/media/sanitarios-02.jpg',
      '/media/sanitarios-03.jpg',
      '/media/sanitarios-04.jpg',
      '/media/sanitarios-05.jpg',
    ],
    imageKind: 'real',
    featured: true,
  },
  {
    id: 'proj-fachada-glasroc',
    slug: 'sistema-glasroc-zonas-tecnicas',
    title: 'Revestimento Técnico Glasroc & Zonas de Elevada Exigência',
    category: 'Obras novas',
    tags: ['Obras novas', 'Comercial', 'Tetos e divisórias'],
    stage: 'Registo de obra',
    locationLabel: 'Região Norte, Portugal',
    summary:
      'Aplicação de placas técnicas de alta resistência à humidade e intempérie com nichos integrados e proteção de infraestruturas.',
    description:
      'Montagem de paramentos e tetos com sistema Glasroc X em zonas técnicas e acessos sujeitos a maior humidade, assegurando estanquidade, estabilidade dimensional e acabamento preparado para revestimento final.',
    servicesUsed: [
      'Divisórias em Pladur',
      'Isolamento térmico e acústico',
      'Barramento e preparação de superfícies',
    ],
    technicalHighlights: [
      'Placas técnicas de fibra de vidro e gesso para zonas críticas',
      'Tratamento de juntas com argamassa e banda própria de sistema',
      'Recortes precisos para nichos técnicos e caixas de segurança',
    ],
    coverImage: '/media/glasroc-01.jpg',
    gallery: ['/media/glasroc-01.jpg', '/media/glasroc-02.jpg'],
    imageKind: 'real',
    featured: true,
  },
  {
    id: 'proj-espaco-comercial-arcos',
    slug: 'remodelacao-teto-espaco-comercial',
    title: 'Teto Técnico em Sancas e Ilhas para Espaço Comercial',
    category: 'Tetos e divisórias',
    tags: ['Comercial', 'Tetos e divisórias', 'Remodelações'],
    stage: 'Registo de obra',
    locationLabel: 'Porto e Região Norte, Portugal',
    summary:
      'Execução de estrutura metálica suspensa de grande vão com integração de tetos modulados, vigas em pladur e condutas AVAC.',
    description:
      'Conceção estrutural de tetos rebaixados mistos combinando gesso cartonado contínuo nas faixas perimetrais com painéis técnicos centrais, garantindo acesso à manutenção de AVAC e estética limpa em espaço amplo.',
    servicesUsed: [
      'Tetos falsos e rebaixados',
      'Isolamento térmico e acústico',
      'Barramento e preparação de superfícies',
    ],
    technicalHighlights: [
      'Estrutura suspensa calibrada segundo norma EN 13964',
      'Compatibilização com condutas de ventilação e pilares existentes',
      'Transição precisa entre placa contínua e teto técnico registável',
    ],
    coverImage: '/media/comercial-01.jpg',
    gallery: ['/media/comercial-01.jpg', '/media/comercial-02.jpg', '/media/comercial-03.jpg'],
    imageKind: 'real',
    featured: true,
  },
  {
    id: 'proj-moradia-reabilitacao',
    slug: 'reabilitacao-integral-moradia-isolamento',
    title: 'Reabilitação Integral de Moradia com Isolamento em Lã Mineral',
    category: 'Residencial',
    tags: ['Residencial', 'Remodelações', 'Obras novas'],
    stage: 'Registo de obra',
    locationLabel: 'Região Norte, Portugal',
    summary:
      'Trasdosados autoportantes, isolamento térmico-acústico contínuo e tetos falsos preparados para climatização encastrada.',
    description:
      'Intervenção completa de interior em moradia em reabilitação, incluindo estruturação metálica perimetral, preenchimento total com lã mineral certificada, arcos e nichos em placa hidrófuga e caixa técnica para unidade de teto.',
    servicesUsed: [
      'Isolamento térmico e acústico',
      'Tetos falsos e rebaixados',
      'Divisórias em Pladur',
    ],
    technicalHighlights: [
      'Preenchimento integral com lã de rocha de elevada densidade',
      'Placas hidrófugas em zonas de transição e caixilhos novos',
      'Sanca técnica dedicada para equipamento de climatização central',
    ],
    coverImage: '/media/moradia-01.jpg',
    gallery: [
      '/media/moradia-01.jpg',
      '/media/moradia-02.jpg',
      '/media/moradia-03.jpg',
      '/media/moradia-04.jpg',
      '/media/moradia-05.jpg',
      '/media/moradia-06.jpg',
      '/media/moradia-07-exaustor.jpg',
      '/media/moradia-08-vao-antes.jpg',
      '/media/moradia-09-vao-depois.jpg',
    ],
    imageKind: 'real',
    featured: true,
  },
  {
    id: 'proj-divisoria-porta-correr',
    slug: 'divisoria-acustica-porta-correr-embutida',
    title: 'Divisória Acústica com Cassete de Porta de Correr Embutida',
    category: 'Remodelações',
    tags: ['Residencial', 'Remodelações', 'Tetos e divisórias'],
    stage: 'Registo de obra',
    locationLabel: 'Região Norte, Portugal',
    summary:
      'Substituição e revestimento de parede interior com integração de cassete metálica para porta de correr oculta e lã mineral.',
    description:
      'Transformação de divisão interior com otimização máxima da área útil através da instalação de cassete de porta deslizante embutida na própria parede em pladur, reforçada com isolamento em lã mineral e placa dupla/hidrófuga.',
    servicesUsed: [
      'Divisórias em Pladur',
      'Isolamento térmico e acústico',
    ],
    technicalHighlights: [
      'Cassete metálica perfeitamente aprumada para porta deslizante',
      'Isolamento térmico e acústico no interior da estrutura',
      'Ganho de área útil sem raio de abertura de porta tradicional',
    ],
    coverImage: '/media/porta-correr-01.jpg',
    gallery: [
      '/media/porta-correr-01.jpg',
      '/media/porta-correr-02.jpg',
      '/media/porta-correr-03.jpg',
    ],
    imageKind: 'real',
    featured: false,
  },
  {
    id: 'proj-sala-lareira-nichos',
    slug: 'sala-estar-lareira-nichos-iluminados',
    title: 'Parede Arquitetónica de Sala com Lareira e Nichos Iluminados',
    category: 'Interiores',
    tags: ['Interiores', 'Residencial', 'Remodelações'],
    stage: 'Concluído',
    locationLabel: 'Região Norte, Portugal',
    summary:
      'Bloco central em pladur para televisão e lareira elétrica ladeado por estantes simétricas com ripado e iluminação LED.',
    description:
      'Projeto decorativo de sala de estar executado integralmente em gesso cartonado com nichos retroiluminados, painéis ripados de contraste acústico-visual, armários inferiores integrados e acabamento final liso pintado.',
    servicesUsed: [
      'Decoração interna',
      'Barramento e preparação de superfícies',
      'Acabamentos e pintura',
    ],
    technicalHighlights: [
      'Reforço estrutural interno para suspensão segura de TV e lareira',
      'Iluminação quente integrada em cada nicho com cablagem oculta',
      'Acabamento contínuo sem juntas visíveis entre módulos e teto',
    ],
    coverImage: '/media/sala-lareira-01.jpg',
    gallery: ['/media/sala-lareira-01.jpg'],
    imageKind: 'real',
    featured: false,
  },
  {
    id: 'proj-corredor-teto-led',
    slug: 'teto-corredor-e-revestimento-pilar',
    title: 'Teto Contínuo de Corredor & Revestimento de Pilar Hidrófugo',
    category: 'Tetos e divisórias',
    tags: ['Tetos e divisórias', 'Obras novas', 'Comercial'],
    stage: 'Registo de obra',
    locationLabel: 'Porto e Região Norte, Portugal',
    summary:
      'Montagem de tetos falsos em placa standard e revestimento de pilares em pladur hidrófugo com preparação para iluminação embutida.',
    description:
      'Execução técnica de corredor técnico com alinhamento de calhas lineares no teto falso e forra hidrófuga em pilares e prumadas, garantindo planeza e proteção mecânica das juntas antes da demão final.',
    servicesUsed: [
      'Tetos falsos e rebaixados',
      'Divisórias em Pladur',
      'Barramento e preparação de superfícies',
    ],
    technicalHighlights: [
      'Alinhamento a laser para iluminação linear contínua em corredor',
      'Placas hidrófugas em zonas de transição estrutural e pilares',
      'Tratamento armado de juntas e cantos para acabamento Q4',
    ],
    coverImage: '/media/corredor-teto-01.jpg',
    gallery: ['/media/corredor-teto-01.jpg', '/media/pilar-hidrofugo-01.jpg'],
    imageKind: 'real',
    featured: false,
  },
  {
    id: 'proj-teto-sanca-azul',
    slug: 'teto-falso-sanca-led-azul',
    title: 'Teto Falso Decorativo com Ilha Central & Sanca LED',
    category: 'Interiores',
    tags: ['Interiores', 'Tetos e divisórias', 'Residencial'],
    stage: 'Concluído',
    locationLabel: 'Região Norte, Portugal',
    summary:
      'Rebaixamento perimetral com ilha central geométrica, projetores LED encastrados e sanca de iluminação indireta.',
    description:
      'Solução decorativa para sala de estar combinando teto falso de níveis diferenciados, pontos focais encastrados e fita LED oculta em sanca contínua para ambiente acolhedor e contemporâneo.',
    servicesUsed: [
      'Tetos falsos e rebaixados',
      'Decoração interna',
      'Acabamentos e pintura',
    ],
    technicalHighlights: [
      'Geometria em dois planos com iluminação perimetral oculta',
      'Recortes precisos para focos LED encastrados',
      'Acabamento contínuo pronto para pintura interior',
    ],
    coverImage: '/media/teto-led-azul-01.jpg',
    gallery: ['/media/teto-led-azul-01.jpg'],
    imageKind: 'real',
    featured: false,
  },
];

export interface BeforeAfterPair {
  id: string;
  title: string;
  subtitle: string;
  beforeImage: string;
  afterImage: string;
  kindLabel: 'Registo de obra' | 'Exemplo de transformação';
  notes: string;
}

export const BEFORE_AFTER_PAIRS: BeforeAfterPair[] = [
  {
    id: 'ba-remodelacao-sala',
    title: 'Remodelação de Sala & Cozinha Aberta',
    subtitle: 'Redistribuição espacial, teto contínuo e iluminação',
    beforeImage: '/media/ba-remodelacao-antes.jpg',
    afterImage: '/media/ba-remodelacao-depois.jpg',
    kindLabel: 'Exemplo de transformação',
    notes: 'Reorganização completa de vão antigo com novo arco em pladur, teto rebaixado e iluminação integrada.',
  },
  {
    id: 'ba-teto-led',
    title: 'Teto Falso Rebaixado com Sanca LED',
    subtitle: 'Do barramento estrutural à iluminação arquitetónica',
    beforeImage: '/media/ba-teto-led-antes.jpg',
    afterImage: '/media/ba-teto-led-depois.jpg',
    kindLabel: 'Exemplo de transformação',
    notes: 'Transformação de sanca em gesso cartonado com iluminação perimetral quente e acabamento Q4.',
  },
  {
    id: 'ba-porta-correr',
    title: 'Parede com Cassete de Porta de Correr',
    subtitle: 'Estrutura metálica + lã mineral até ao fecho em placa',
    beforeImage: '/media/ba-parede-antes.jpg',
    afterImage: '/media/ba-parede-depois.jpg',
    kindLabel: 'Registo de obra',
    notes: 'Registo real de obra: montagem de cassete metálica e isolamento acústico antes e após fecho com placas hidrófugas.',
  },
  {
    id: 'ba-vao-exterior',
    title: 'Vão Exterior — Isolamento e Placa',
    subtitle: 'Da estrutura com lã mineral ao fecho hidrófugo',
    beforeImage: '/media/moradia-08-vao-antes.jpg',
    afterImage: '/media/moradia-09-vao-depois.jpg',
    kindLabel: 'Registo de obra',
    notes: 'Registo real de obra: preenchimento da estrutura metálica com lã de rocha seguido de revestimento integral em placas hidrófugas.',
  },
  {
    id: 'ba-sala-led-cove',
    title: 'Sala Contemporânea com Sanca LED',
    subtitle: 'Montagem de gesso cartonado até ao ambiente finalizado',
    beforeImage: '/media/ba-sala-led-antes.jpg',
    afterImage: '/media/ba-sala-led-depois.jpg',
    kindLabel: 'Exemplo de transformação',
    notes: 'Aplicação de placas e tratamento de teto falso até à iluminação LED perimetral quente e acabamento final minimalista.',
  },
  {
    id: 'ba-cozinha-moderna',
    title: 'Remodelação Integral de Cozinha',
    subtitle: 'Renovação completa de paredes, teto e iluminação',
    beforeImage: '/media/ba-cozinha-antes.jpg',
    afterImage: '/media/ba-cozinha-depois.jpg',
    kindLabel: 'Exemplo de transformação',
    notes: 'Transformação total de cozinha antiga com tetos e paredes contínuas em pladur, mobiliário claro e iluminação funcional.',
  },
];
