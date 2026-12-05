import type { SiteConfig } from '@/types/siteConfig';

export const auraStudioPreset: SiteConfig = {
  slug: 'aura-studio',
  presetLabel: '3D Apple · Dark',
  niche: 'Immersive Web · 3D',
  layoutMode: 'landing',
  motionPreset: 'kinetic',
  typography: 'sans-tech',
  theme: {
    mode: 'dark',
    bg: '#09090B',
    surface: '#111115',
    surfaceElevated: '#18181E',
    border: 'rgba(255, 255, 255, 0.1)',
    text: '#F4F4F6',
    textMuted: '#A1A1AA',
    accent: '#D4FF3F',
    accentText: '#09090B',
    accentSoft: 'rgba(212, 255, 63, 0.14)',
    glowPrimary: 'rgba(212, 255, 63, 0.16)',
    glowSecondary: 'rgba(56, 189, 248, 0.12)',
  },
  seo: {
    title: 'AURA Studio — Scrollytelling 3D & Landing Pages Estilo Awwwards',
    description:
      'Criamos experiências imersivas com Scrollytelling 3D, WebGL 60 FPS e arquitetura Apple-style prontas para comercializar.',
  },
  brand: {
    name: 'AURA Studio',
    mark: 'AU',
    tagline: 'Immersive Web & Scrollytelling 3D',
    whatsappNumber: '5511999999999',
    email: 'contato@aurastudio.com.br',
  },
  navigation: [
    { label: 'Cena 3D', href: '#top' },
    { label: 'Diferenciais', href: '#diferenciais' },
    { label: 'Método', href: '#metodo' },
    { label: 'Planos', href: '#planos' },
    { label: 'FAQ', href: '#faq' },
  ],
  immersive3D: {
    enabled: true,
    archetype: 'spatial-monolith',
    primaryColor: '#1E222B',
    secondaryColor: '#E4E4F0',
    emissiveColor: '#D4FF3F',
    metalness: 0.92,
    roughness: 0.16,
    rimLightColor: '#38BDF8',
    particleColor: '#D4FF3F',
    scrollHint: 'Explorar cena 3D',
    chapters: [
      {
        id: 'ato-1-abertura',
        tag: '01 · Abertura',
        eyebrow: 'Scrollytelling 3D · Padrão Awwwards',
        title: 'Experiências 3D que prendem o olhar e vendem',
        highlightWord: 'vendem',
        description:
          'Role a página para controlar a câmera, iluminação de estúdio e desmontagem 3D em tempo real — a mesma linguagem imersiva usada em lançamentos da Apple.',
        align: 'center',
        ctaLabel: 'Solicitar proposta',
      },
      {
        id: 'ato-2-orbita',
        tag: '02 · Órbita 360°',
        eyebrow: 'Câmera Coreografada · WebGL 60 FPS',
        title: 'Cada rolagem rege a câmera como um filme interativo',
        description:
          'Com scroll inercial Lenis e materiais físicos PBR (vidro refrativo, titânio escovado e reflexos HDRI), o visitante explora o produto com fluidez sem peso excessivo.',
        align: 'right',
        statValue: '60 FPS',
        statLabel: 'Renderização GPU em tempo real',
        specs: ['React Three Fiber', 'Lenis Smooth Scroll', 'HDRI Studio Lights'],
      },
      {
        id: 'ato-3-exploded',
        tag: '03 · Exploded View',
        eyebrow: 'Vista Explodida · Assinatura Apple',
        title: 'Camadas se separam no espaço revelando a engenharia',
        description:
          'No ponto alto da narrativa, anéis metálicos, cúpula óptica e núcleo luminoso se expandem em sincronia exata com o scroll — ou troque por qualquer modelo .GLB do cliente em 1 linha.',
        align: 'left',
        statValue: '+3.8x',
        statLabel: 'Retenção média na página',
        specs: ['Exploded View 3D', 'Suporte a .GLB / Blender', 'Zero assets quebrados'],
      },
      {
        id: 'ato-4-conversao',
        tag: '04 · Conversão',
        eyebrow: 'Reconstrução & Fechamento',
        title: 'Design premiado conectado direto ao seu comercial',
        highlightWord: 'comercial',
        description:
          'A narrativa 3D entrega o visitante impressionado direto para planos, prova social e captação instantânea no WhatsApp — stack 100% MIT pronta para comercializar.',
        align: 'center',
        ctaLabel: 'Quero uma página assim',
      },
    ],
  },
  hero: {
    eyebrow: 'Padrão Comercial · Motion 60 FPS',
    headline: 'Landing pages que transformam atenção em vendas',
    highlightWord: 'vendas',
    subheadline:
      'Unimos direção de arte autoral, motion design coreografado e código ultraleve para tirar sua marca da estética genérica e multiplicar a taxa de conversão.',
    primaryCta: {
      label: 'Solicitar proposta',
      action: 'modal',
    },
    secondaryCta: {
      label: 'Ver estrutura',
      href: '#diferenciais',
    },
    trustBadges: [
      'Entrega em 7 dias úteis',
      'Core Web Vitals 98+',
      'Código 100% seu (sem mensalidade presa)',
    ],
    visualCard: {
      badge: 'Painel de Conversão',
      title: 'Arquitetura cinética sob medida',
      subtitle: 'Cada bloco guia o olhar até a chamada para ação com tempo de resposta instantâneo.',
      metricValue: '+3.8x',
      metricLabel: 'Aumento médio em leads qualificados',
      highlights: [
        { label: 'Carregamento LCP', value: '0.6s · Static Edge' },
        { label: 'Stack Comercial', value: 'React + Motion + CSS' },
      ],
    },
  },
  marquee: {
    label: 'Tecnologias e padrões aplicados em cada entrega comercial',
    items: [
      'MOTION DESIGN 60FPS',
      'SCROLL-DRIVEN CSS',
      'SEO TÉCNICO',
      'BENTO ARCHITECTURE',
      'ACESSIBILIDADE WCAG AA',
      'WHATSAPP CONVERSION FLOW',
      'ZERO BLOAT',
    ],
  },
  metrics: [
    {
      value: 99,
      suffix: '/100',
      label: 'Performance Mobile',
      detail: 'Bundle estático otimizado com carregamento imediato em 4G.',
    },
    {
      value: 3.8,
      prefix: '+',
      suffix: 'x',
      label: 'Taxa de Conversão',
      detail: 'Copy estruturada com hierarquia visual e micro-interações estratégicas.',
    },
    {
      value: 7,
      suffix: ' dias',
      label: 'Do Briefing ao Ar',
      detail: 'Motor modular acelerado para lançar campanhas sem atrasos.',
    },
    {
      value: 100,
      suffix: '%',
      label: 'Propriedade do Código',
      detail: 'Licença comercial livre para hospedar onde o cliente preferir.',
    },
  ],
  bento: {
    id: 'diferenciais',
    eyebrow: 'Arquitetura Modular',
    title: 'Tudo que uma página vendável precisa para impressionar no primeiro segundo',
    subtitle:
      'Sem templates engessados. Cada componente responde ao cursor, respeita acessibilidade e mantém consistência de marca.',
    items: [
      {
        id: 'kinetic-motion',
        icon: 'sparkles',
        eyebrow: 'Motion System',
        title: 'Coreografia de entrada e scroll-driven nativo',
        description:
          'Tipografia com reveal mascarado, barra de progresso em CSS nativo e física de molas ajustada por nicho — tudo acelerado na GPU e com suporte automático a prefers-reduced-motion.',
        span: 'wide',
        metric: 'GPU · 60fps',
        tags: ['Motion React', 'Scroll Timeline CSS', 'Reduced Motion'],
      },
      {
        id: 'conversion-flow',
        icon: 'zap',
        eyebrow: 'Alta Conversão',
        title: 'Captação direto no modal e WhatsApp',
        description:
          'Modal nativo acessível com pré-seleção de plano e handoff imediato com mensagem formatada para o comercial.',
        span: 'normal',
        metric: '< 15s lead',
      },
      {
        id: 'design-tokens',
        icon: 'palette',
        eyebrow: 'White-Label Ready',
        title: 'Troca total de identidade em minutos',
        description:
          'Paleta, tipografia, ritmo de animação e textos vivem em um único arquivo tipado de configuração por cliente.',
        span: 'normal',
        metric: '1 arquivo',
      },
      {
        id: 'edge-speed',
        icon: 'cpu',
        eyebrow: 'Engenharia Limpa',
        title: 'Build estático ultrarrápido e custo zero de servidor',
        description:
          'Publique em Vercel, Netlify ou Cloudflare Pages com SSL automático, SEO configurado e zero dependência de plugins pesados.',
        span: 'wide',
        metric: 'Zero mensalidade',
        tags: ['Vite Static Build', 'TypeScript Strict', 'MIT Stack'],
      },
    ],
  },
  process: {
    id: 'metodo',
    eyebrow: 'Fluxo de Entrega',
    title: 'Um processo previsível para escalar vendas de páginas',
    subtitle:
      'Estruturado tanto para vender projetos sob medida quanto para operar uma fábrica de mini-sites recorrentes.',
    steps: [
      {
        number: '01',
        title: 'Diagnóstico & Posicionamento',
        description:
          'Definimos público, oferta irresistível, paleta de autoridade e estrutura de argumentos orientada a objeções reais.',
        deliverable: 'Mapa de copy + Tokens visuais',
      },
      {
        number: '02',
        title: 'Direção de Arte & Motion',
        description:
          'Configuramos o preset visual, animações de entrada, cards interativos e ritmo cinético alinhado ao ticket do cliente.',
        deliverable: 'Preview interativo em link ao vivo',
      },
      {
        number: '03',
        title: 'Deploy, Rastreio & Handoff',
        description:
          'Publicamos no domínio próprio com SSL, eventos de conversão configurados e testes reais em mobile e desktop.',
        deliverable: 'Site no ar + Repositório pronto',
      },
    ],
  },
  pricing: {
    id: 'planos',
    eyebrow: 'Formatos Comerciais',
    title: 'Escolha o pacote ideal para o momento da sua marca',
    subtitle:
      'Referência pronta para precificar seus serviços em projeto fechado ou recorrência mensal de otimização.',
    billingToggleLabels: ['Projeto Fechado', 'Recorrência / Care'],
    tiers: [
      {
        id: 'mini-site',
        name: 'Mini-Site Express',
        badge: 'Entrada',
        description: 'Ideal para profissionais liberais, criadores e tráfego direto do Instagram.',
        priceOneTime: 'R$ 1.490',
        priceMonthly: 'R$ 290',
        ctaLabel: 'Quero o Mini-Site',
        features: [
          'Cartão de identidade com motion hero',
          'Links de conversão e destaque de cases',
          'Botão WhatsApp com briefing automático',
          'SEO básico + hospedagem estática gratuita',
        ],
      },
      {
        id: 'landing-pro',
        name: 'Landing Page Pro',
        badge: 'Mais Vendido',
        featured: true,
        description: 'Página completa de vendas com Bento Grid, provas sociais, planos e FAQ animado.',
        priceOneTime: 'R$ 3.400',
        priceMonthly: 'R$ 590',
        ctaLabel: 'Solicitar Landing Pro',
        features: [
          'Direção de arte exclusiva + Motion System',
          'Seções completas de alta conversão',
          'Modal de captação nativo + integração WhatsApp',
          'Otimização Core Web Vitals (95+ garantido)',
          '2 rodadas de refinamento incluídas',
        ],
      },
      {
        id: 'scale-system',
        name: 'Sistema Multi-Páginas',
        badge: 'Agências',
        description: 'Para lançamentos, múltiplas ofertas ou testes A/B contínuos com velocidade.',
        priceOneTime: 'R$ 6.800',
        priceMonthly: 'R$ 1.190',
        ctaLabel: 'Falar sobre Escala',
        features: [
          'Até 3 variações de landing pages no mesmo motor',
          'Design system documentado e reutilizável',
          'Integração com CRM / Webhook / Pixel',
          'Suporte prioritário para novas campanhas',
        ],
      },
    ],
  },
  testimonials: {
    id: 'depoimentos',
    eyebrow: 'Prova Real',
    title: 'Quem eleva a percepção visual cobra mais caro e fecha mais rápido',
    items: [
      {
        quote:
          'Saímos de um construtor lento para essa arquitetura com motion. Em duas semanas o custo por lead caiu 41% e os clientes já chegam elogiando o nível da página.',
        author: 'Camila Vasconcelos',
        role: 'Head de Growth',
        company: 'Vértice SaaS',
        result: '-41% CPL',
      },
      {
        quote:
          'O padrão modular permitiu entregar 6 landing pages comerciais no primeiro mês sem perder o aspecto artesanal de agência boutique.',
        author: 'Bruno Alencar',
        role: 'Fundador',
        company: 'Kova Digital',
        result: '6x mais rápido',
      },
      {
        quote:
          'Nosso tráfego pago finalmente converte no celular. A página abre instantaneamente e o fluxo do modal direto para o WhatsApp dobrou os agendamentos.',
        author: 'Fernanda Lins',
        role: 'Diretora Comercial',
        company: 'Norte Engenharia',
        result: '2.1x agenda',
      },
    ],
  },
  faq: {
    id: 'faq',
    eyebrow: 'Dúvidas Frequentes',
    title: 'Perguntas antes de começar',
    subtitle: 'Transparência total sobre prazo, tecnologia e direitos comerciais.',
    items: [
      {
        question: 'Posso comercializar páginas construídas com esse padrão para meus clientes?',
        answer:
          'Sim. Toda a base utiliza bibliotecas de licença comercial livre (MIT e ISC: React, Vite, Tailwind CSS, Motion e Lucide), permitindo vender projetos sob medida ou pacotes de mini-sites sem royalties.',
      },
      {
        question: 'As animações deixam o site pesado no celular?',
        answer:
          'Não. Todas as animações atuam apenas em propriedades de composição da GPU (transform e opacity) ou em Scroll-Driven Animations nativas do navegador, respeitando automaticamente a preferência de movimento reduzido do usuário.',
      },
      {
        question: 'Onde posso hospedar a página depois de pronta?',
        answer:
          'O comando de build gera arquivos estáticos puros na pasta dist/. Você pode publicar gratuitamente na Vercel, Netlify, Cloudflare Pages ou em qualquer servidor tradicional do cliente.',
      },
      {
        question: 'Como funciona a personalização para cada novo cliente?',
        answer:
          'Basta rodar o comando npm run new:page para gerar um novo preset tipado com cores, fontes, copy e ritmo de motion próprios, sem duplicar componentes de interface.',
      },
    ],
  },
  finalCta: {
    eyebrow: 'Pronto para lançar',
    title: 'Eleve o nível visual das suas páginas e venda com autoridade',
    subtitle:
      'Agende um diagnóstico de 15 minutos ou receba uma proposta sob medida para seu próximo projeto.',
    buttonLabel: 'Começar meu projeto agora',
    guarantee: 'Resposta em até 2 horas úteis · Escopo fechado sem surpresas',
  },
  modal: {
    title: 'Solicitar proposta personalizada',
    subtitle: 'Preencha os dados essenciais para montar o diagnóstico e abrir o atendimento.',
    submitLabel: 'Gerar resumo e avançar',
    serviceOptions: [
      'Landing Page Pro',
      'Mini-Site Express',
      'Sistema Multi-Páginas',
      'Consultoria de Motion & Conversão',
    ],
    successTitle: 'Briefing estruturado!',
    successMessage:
      'Tudo pronto. Clique abaixo para enviar sua solicitação já formatada direto no WhatsApp.',
  },
  footer: {
    copyright: '© 2026 AURA Studio. Todos os direitos reservados.',
    note: 'Built with MotionForge Engine · MIT Commercial Stack',
  },
};
