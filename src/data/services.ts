export interface ServiceItem {
  id: string;
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  benefits: string[];
  technicalDetail: string;
  enNorms: string[];
  image: string;
  imageKind: 'reference' | 'real';
  imageLabel: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'divisorias-pladur',
    slug: 'divisorias-em-pladur',
    number: '01',
    title: 'Divisórias em Pladur',
    shortTitle: 'Divisórias em Pladur',
    summary: 'Criação de novos ambientes internos com aproveitamento rigoroso do espaço e versatilidade arquitetónica.',
    description:
      'Construção de paredes interiores, divisórias com portas de correr embutidas, nichos retroiluminados e revestimentos técnicos em gesso cartonado, adaptados a habitações e espaços comerciais.',
    benefits: [
      'Obra rápida, limpa e com menor sobrecarga estrutural',
      'Passagem oculta de cablagens elétricas, AVAC e canalizações',
      'Opções resistentes à humidade (hidrófugo) e ao fogo',
    ],
    technicalDetail:
      'Perfis de aço galvanizado de alta rigidez com banda acústica perimetral, fixação calibrada e placa conforme norma EN 520.',
    enNorms: ['EN 520', 'EN ISO 717'],
    image: '/media/service-divisorias.jpg',
    imageKind: 'reference',
    imageLabel: 'Referência de serviço — Divisórias & Nichos',
  },
  {
    id: 'tetos-falsos',
    slug: 'tetos-falsos-e-rebaixados',
    number: '02',
    title: 'Tetos Falsos e Rebaixados',
    shortTitle: 'Tetos Falsos & LED',
    summary: 'Design contemporâneo com sancas de luz indireta, iluminação LED integrada e correção acústica.',
    description:
      'Execução de tetos suspensos contínuos ou modulados, caixas de cortinado, sancas luminosas e rebaixamentos técnicos para ocultar condutas de climatização com precisão geométrica.',
    benefits: [
      'Integração perfeita de iluminação LED linear e focos encastrados',
      'Regularização de pés-direitos e ocultação de infraestruturas',
      'Conforto térmico e acústico superior em salas, quartos e lojas',
    ],
    technicalDetail:
      'Estrutura primária e secundária suspensa por varões reguláveis com nivelamento a laser, cumprindo os requisitos da norma EN 13964.',
    enNorms: ['EN 13964', 'EN 520'],
    image: '/media/service-tetos.jpg',
    imageKind: 'reference',
    imageLabel: 'Referência de serviço — Teto Falso com Sanca LED',
  },
  {
    id: 'isolamento-termico-acustico',
    slug: 'isolamento-termico-e-acustico',
    number: '03',
    title: 'Isolamento Térmico e Acústico',
    shortTitle: 'Isolamento Térmico & Acústico',
    summary: 'Sistemas certificados UE para melhoria do conforto interior, redução de ruído e eficiência energética.',
    description:
      'Aplicação de lã mineral de alta densidade e soluções multicamada no interior de divisórias, trasdosados e tetos falsos, criando ambientes mais silenciosos, eficientes e saudáveis.',
    benefits: [
      'Redução efetiva da transmissão sonora entre divisões e pisos',
      'Menor perda térmica no inverno e maior frescura no verão',
      'Contribuição direta para a valorização energética do imóvel',
    ],
    technicalDetail:
      'Lã de rocha ou lã mineral certificada segundo EN 13162–13171, combinada com bandas resilientes e placas acústicas segundo EN ISO 717.',
    enNorms: ['EN 13162–13171', 'EN ISO 717', 'EN 13501'],
    image: '/media/service-isolamento.jpg',
    imageKind: 'reference',
    imageLabel: 'Referência de serviço — Isolamento Térmico e Acústico',
  },
  {
    id: 'barramento',
    slug: 'barramento-e-preparacao-de-superficies',
    number: '04',
    title: 'Barramento e Preparação de Superfícies',
    shortTitle: 'Barramento Profissional',
    summary: 'Tratamento rigoroso de juntas, parafusos e superfícies contínuas para um acabamento perfeitamente liso.',
    description:
      'Execução cuidada de armadura de juntas com fita adequada, múltiplas demãos de massa específica e lixagem controlada para eliminar ondulações mesmo sob luz rasante.',
    benefits: [
      'Juntas invisíveis e superfícies preparadas para pintura exigente',
      'Prevenção de fissuras através de perfis de canto e fitas armadas',
      'Uniformidade de absorção antes da aplicação de primário',
    ],
    technicalDetail:
      'Tratamento de juntas em camadas sucessivas até nível de acabamento Q3/Q4 conforme exigência luminosa do espaço.',
    enNorms: ['EN 520'],
    image: '/media/service-barramento.jpg',
    imageKind: 'reference',
    imageLabel: 'Referência de serviço — Superfície Barrada Q4',
  },
  {
    id: 'acabamentos-pintura',
    slug: 'acabamentos-e-pintura',
    number: '05',
    title: 'Acabamentos e Pintura',
    shortTitle: 'Acabamentos & Pintura',
    summary: 'Pintura decorativa interior e exterior, proteção integral do espaço e acabamento premium duradouro.',
    description:
      'Preparação com primários adequados ao suporte, aplicação de tintas laváveis e ecológicas de baixa emissão de COV, efeitos decorativos e retoques finais de elevada precisão.',
    benefits: [
      'Tintas duráveis, laváveis e adequadas a ambientes saudáveis',
      'Recortes limpos em sancas, rodapés e caixilharias',
      'Proteção completa de pavimentos e mobiliário durante a pintura',
    ],
    technicalDetail:
      'Sistema completo de primário fixador e tintas acrílicas ou vinílicas mate/acetinadas com controlo de luz rasante.',
    enNorms: ['Diretiva 89/391/CEE'],
    image: '/media/service-pintura.jpg',
    imageKind: 'reference',
    imageLabel: 'Referência de serviço — Pintura Arquitetónica',
  },
  {
    id: 'decoracao-interna',
    slug: 'decoracao-interna',
    number: '06',
    title: 'Decoração Interna',
    shortTitle: 'Decoração Interna',
    summary: 'Soluções arquitetónicas em pladur feitas à medida: estantes, painéis de TV, lareiras e molduras.',
    description:
      'Conceção e execução de elementos decorativos em gesso cartonado integrados na arquitetura da casa ou loja — móveis de sala, paredes com lareira elétrica, cabeceiras e jogos de volumes.',
    benefits: [
      'Integração orgânica sem arestas visíveis nem módulos desalinhados',
      'Personalização total segundo o estilo contemporâneo do cliente',
      'Combinação com ripado de madeira, iluminação quente e nichos',
    ],
    technicalDetail:
      'Reforços estruturais internos para fixação segura de televisores, prateleiras e equipamentos de climatização ou lareiras.',
    enNorms: ['EN 520', 'EN 13501'],
    image: '/media/service-decoracao.jpg',
    imageKind: 'reference',
    imageLabel: 'Referência de serviço — Decoração & Design Interior',
  },
];
