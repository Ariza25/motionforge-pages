import type { SiteConfig } from '@/types/siteConfig';

export const lumiereAtelierPreset: SiteConfig = {
  slug: 'lumiere-atelier',
  presetLabel: '3D Editorial · Light',
  niche: 'Luxo & Alto Padrão',
  layoutMode: 'landing',
  motionPreset: 'editorial',
  typography: 'editorial-serif',
  theme: {
    mode: 'light',
    bg: '#F8F5F0',
    surface: '#FFFFFF',
    surfaceElevated: '#F1ECE4',
    border: 'rgba(20, 38, 32, 0.12)',
    text: '#142620',
    textMuted: '#51625B',
    accent: '#142620',
    accentText: '#F8F5F0',
    accentSoft: 'rgba(184, 147, 82, 0.18)',
    glowPrimary: 'rgba(184, 147, 82, 0.22)',
    glowSecondary: 'rgba(20, 38, 32, 0.08)',
  },
  seo: {
    title: 'LUMIÈRE Atelier — Experiência 3D Editorial & Dermatologia Estética',
    description:
      'Scrollytelling 3D editorial em estética de alto padrão. Protocolos personalizados de rejuvenescimento natural em São Paulo.',
  },
  brand: {
    name: 'LUMIÈRE Atelier',
    mark: 'LA',
    tagline: 'Estética regenerativa & naturalidade',
    whatsappNumber: '5511988888888',
    email: 'concierge@lumiereatelier.com.br',
  },
  navigation: [
    { label: 'Experiência 3D', href: '#top' },
    { label: 'Protocolos', href: '#diferenciais' },
    { label: 'Jornada', href: '#metodo' },
    { label: 'Programas', href: '#planos' },
    { label: 'Dúvidas', href: '#faq' },
  ],
  immersive3D: {
    enabled: true,
    archetype: 'botanical-prism',
    primaryColor: '#1E3A32',
    secondaryColor: '#FFFDF8',
    emissiveColor: '#C59B4E',
    metalness: 0.78,
    roughness: 0.18,
    rimLightColor: '#E8CFA0',
    particleColor: '#B89352',
    scrollHint: 'Iniciar jornada 3D',
    chapters: [
      {
        id: 'ato-1-essencia',
        tag: '01 · Essência',
        eyebrow: 'Jardins · São Paulo · Editorial 3D',
        title: 'Beleza natural guiada por ciência e precisão',
        highlightWord: 'precisão',
        description:
          'Deslize suavemente para vivenciar nossa curadoria regenerativa — unindo escultura cristalina em 3D, mapeamento facial digital e atendimento privativo.',
        align: 'center',
        ctaLabel: 'Agendar avaliação',
      },
      {
        id: 'ato-2-curadoria',
        tag: '02 · Curadoria',
        eyebrow: 'Mapeamento 3D · Estética Sensorial',
        title: 'Luz, textura e simetria avaliadas em cada ângulo',
        description:
          'Antes de qualquer protocolo, realizamos uma leitura tridimensional de colágeno, luminosidade e proporções naturais para preservar sua assinatura facial.',
        align: 'right',
        statValue: '98.4%',
        statLabel: 'Satisfação em naturalidade',
        specs: ['Mapeamento Facial 3D', 'Salas Privativas', 'CRM-SP SBD'],
      },
      {
        id: 'ato-3-camadas',
        tag: '03 · Camadas',
        eyebrow: 'Regeneração em Profundidade',
        title: 'Três camadas celulares restauradas sem exageros',
        description:
          'Assim como o prisma se abre no scroll, nossos protocolos atuam em camadas complementares — bioestimulação profunda, ultrassom microfocado e laser soft glow.',
        align: 'left',
        statValue: '12–18m',
        statLabel: 'Longevidade progressiva',
        specs: ['Bioestimulação', 'Laser Soft Glow', 'Zero Downtime'],
      },
      {
        id: 'ato-4-reserva',
        tag: '04 · Concierge',
        eyebrow: 'Experiência Privativa',
        title: 'Reserve seu horário com total discrição',
        highlightWord: 'discrição',
        description:
          'Conheça nossos programas abaixo ou solicite agora o atendimento direto do nosso concierge médico.',
        align: 'center',
        ctaLabel: 'Reservar avaliação 3D',
      },
    ],
  },
  hero: {
    eyebrow: 'Jardins · São Paulo · Atendimento Privativo',
    headline: 'Beleza natural guiada por ciência e precisão',
    highlightWord: 'precisão',
    subheadline:
      'Protocolos autorais de bioestimulação, laser de alta definição e harmonização sutil — desenhados para preservar sua identidade com resultados elegantes.',
    primaryCta: {
      label: 'Agendar avaliação',
      action: 'modal',
    },
    secondaryCta: {
      label: 'Conhecer protocolos',
      href: '#diferenciais',
    },
    trustBadges: [
      'Corpo clínico CRM-SP especialista',
      'Mapeamento facial 3D incluso',
      'Salas privativas sem espera',
    ],
    visualCard: {
      badge: 'Diagnóstico Digital 3D',
      title: 'Planejamento individual de pele',
      subtitle: 'Analisamos textura, colágeno e simetria antes de recomendar qualquer procedimento.',
      metricValue: '98.4%',
      metricLabel: 'Índice de satisfação pós-protocolo',
      highlights: [
        { label: 'Tempo de sessão', value: '60 min · Privativo' },
        { label: 'Retorno à rotina', value: 'Imediato · Minimal' },
      ],
    },
  },
  marquee: {
    label: 'Especialidades e tecnologias certificadas ANVISA',
    items: [
      'BIOESTIMULADORES DE COLÁGENO',
      'ULTRASSOM MICROFOCADO',
      'LASER FRACIONADO',
      'MAPEAMENTO FACIAL 3D',
      'SKINCARE REGENERATIVO',
      'HARMONIZAÇÃO NATURAL',
    ],
  },
  metrics: [
    {
      value: 14,
      suffix: ' anos',
      label: 'Experiência Clínica',
      detail: 'Equipe liderada por dermatologistas titulares da SBD.',
    },
    {
      value: 4200,
      prefix: '+',
      label: 'Protocolos Realizados',
      detail: 'Histórico comprovado com foco em naturalidade e segurança.',
    },
    {
      value: 4.9,
      suffix: '/5',
      label: 'Avaliação Média',
      detail: 'Reconhecimento contínuo no atendimento concierge.',
    },
    {
      value: 100,
      suffix: '%',
      label: 'Plano Personalizado',
      detail: 'Cada jornada começa com leitura digital completa da pele.',
    },
  ],
  bento: {
    id: 'diferenciais',
    eyebrow: 'Protocolos Exclusivos',
    title: 'Cuidado autoral pensado para cada fase da sua pele',
    subtitle:
      'Evitamos excessos. Combinamos tecnologias complementares para estimular resultados progressivos e duradouros.',
    items: [
      {
        id: 'colageno',
        icon: 'sparkles',
        eyebrow: 'Regeneração Celular',
        title: 'Protocolo Lumière Colágeno 360',
        description:
          'Associação inteligente de ultrassom microfocado e bioestimuladores para firmeza profunda, contorno definido e viço natural sem alterar traços.',
        span: 'wide',
        metric: 'Duração 12–18m',
        tags: ['Sem cirurgia', 'Estímulo natural', 'Zero downtime'],
      },
      {
        id: 'scan3d',
        icon: 'compass',
        eyebrow: 'Precisão',
        title: 'Mapeamento Facial 3D',
        description:
          'Leitura milimétrica de manchas, poros, elastina e proporções para acompanhar a evolução real.',
        span: 'normal',
        metric: 'Incluso na 1ª visita',
      },
      {
        id: 'concierge',
        icon: 'shield',
        eyebrow: 'Segurança',
        title: 'Acompanhamento Pós-Procedimento',
        description:
          'Canal direto com a equipe médica e revisão programada em 15 dias para ajuste fino.',
        span: 'normal',
        metric: 'Suporte direto',
      },
      {
        id: 'laser',
        icon: 'award',
        eyebrow: 'Luminosidade',
        title: 'Laser Soft Glow & Uniformização',
        description:
          'Tecnologia suave para textura sedosa, redução de melasma e luminosidade imediata antes de eventos importantes.',
        span: 'wide',
        metric: '30 minutos',
        tags: ['Pele sensível', 'Glow imediato', 'Aprovado ANVISA'],
      },
    ],
  },
  process: {
    id: 'metodo',
    eyebrow: 'Jornada do Paciente',
    title: 'Três etapas serenas, claras e sem pressa',
    subtitle: 'Do primeiro contato ao acompanhamento anual, cada detalhe é conduzido pelo nosso concierge.',
    steps: [
      {
        number: '01',
        title: 'Escuta & Análise 3D',
        description:
          'Conversa reservada para entender sua rotina, desejos e leitura digital de alta precisão da saúde da pele.',
        deliverable: 'Dossiê dermatológico completo',
      },
      {
        number: '02',
        title: 'Curadoria do Protocolo',
        description:
          'Construímos um cronograma transparente respeitando seu calendário social e conforto durante cada aplicação.',
        deliverable: 'Plano visual por etapas',
      },
      {
        number: '03',
        title: 'Execução & Longevidade',
        description:
          'Procedimentos realizados com técnica refinada e acompanhamento preventivo para manter o resultado o ano inteiro.',
        deliverable: 'Revisão médica + rotina home care',
      },
    ],
  },
  pricing: {
    id: 'planos',
    eyebrow: 'Programas de Cuidado',
    title: 'Investimento transparente em protocolos completos',
    subtitle: 'Escolha iniciar por uma avaliação diagnóstica ou ingressar no plano anual de longevidade.',
    billingToggleLabels: ['Protocolo Único', 'Clube Anual'],
    tiers: [
      {
        id: 'avaliacao',
        name: 'Diagnóstico 3D',
        badge: 'Primeiro Passo',
        description: 'Consulta médica aprofundada com mapeamento completo e plano personalizado.',
        priceOneTime: 'R$ 480',
        priceMonthly: 'R$ 390',
        ctaLabel: 'Agendar Diagnóstico',
        features: [
          'Consulta médica de 60 minutos',
          'Exame de imagem facial 3D',
          'Prescrição de skincare sob medida',
          'Valor abatido ao iniciar protocolo',
        ],
      },
      {
        id: 'signature',
        name: 'Lumière Signature',
        badge: 'Preferido',
        featured: true,
        description: 'Nosso protocolo mais procurado para firmeza, luminosidade e rejuvenescimento sutil.',
        priceOneTime: 'R$ 4.200',
        priceMonthly: 'R$ 720',
        ctaLabel: 'Reservar Signature',
        features: [
          'Bioestimulação + Laser Soft Glow',
          'Mapeamento comparativo antes e depois',
          'Kit pós-procedimento calmante incluso',
          'Retorno médico de revisão em 30 dias',
        ],
      },
      {
        id: 'private',
        name: 'Concierge Privé',
        badge: 'Anual',
        description: 'Gestão completa de pele durante 12 meses com agenda prioritária e eventos.',
        priceOneTime: 'R$ 9.600',
        priceMonthly: 'R$ 980',
        ctaLabel: 'Solicitar Convite',
        features: [
          '4 ciclos trimestrais de tecnologia',
          'Sessões preparatórias pré-evento',
          'Atendimento estendido sob demanda',
          'Linha direta com o concierge médico',
        ],
      },
    ],
  },
  testimonials: {
    id: 'depoimentos',
    eyebrow: 'Relatos Reais',
    title: 'A elegância está no resultado que ninguém aponta, mas todos notam',
    items: [
      {
        quote:
          'Pela primeira vez senti que ouviram meu medo de ficar artificial. Meus amigos perguntam se voltei de férias de tão descansada que minha pele ficou.',
        author: 'Helena Moura',
        role: 'Empresária',
        company: 'São Paulo',
        result: 'Naturalidade',
      },
      {
        quote:
          'O ambiente parece um atelier de arquitetura e o exame 3D me deu segurança total sobre cada etapa do tratamento.',
        author: 'Beatriz Prado',
        role: 'Advogada',
        company: 'Jardins',
        result: 'Nota 5/5',
      },
      {
        quote:
          'Pontualidade impecável, explicações claras e acompanhamento pelo WhatsApp no dia seguinte. Experiência de alto padrão do início ao fim.',
        author: 'Renata Queiroz',
        role: 'Diretora Criativa',
        company: 'Itaim Bibi',
        result: 'Paciente há 3 anos',
      },
    ],
  },
  faq: {
    id: 'faq',
    eyebrow: 'Esclarecimentos',
    title: 'Dúvidas comuns antes da sua visita',
    subtitle: 'Informações essenciais sobre o atendimento na LUMIÈRE Atelier.',
    items: [
      {
        question: 'Os procedimentos exigem afastamento do trabalho?',
        answer:
          'A maioria dos nossos protocolos possui recuperação imediata ou leve vermelhidão por poucas horas, permitindo retomar compromissos no mesmo dia.',
      },
      {
        question: 'O valor da consulta de avaliação pode ser abatido?',
        answer:
          'Sim. Caso opte por iniciar qualquer protocolo indicado em até 30 dias após o diagnóstico 3D, o valor da consulta é integralmente revertido.',
      },
      {
        question: 'Como funciona o agendamento privativo?',
        answer:
          'Ao enviar seus dados pelo botão de agendamento, nosso concierge confirma os horários disponíveis em menos de 1 hora diretamente pelo WhatsApp.',
      },
    ],
  },
  finalCta: {
    eyebrow: 'Agenda da Semana',
    title: 'Reserve seu horário privativo e descubra o plano ideal para sua pele',
    subtitle: 'Atendimento com hora marcada, estacionamento com manobrista e discrição absoluta.',
    buttonLabel: 'Agendar minha avaliação',
    guarantee: 'Jardins, São Paulo · Atendimento de segunda a sábado',
  },
  modal: {
    title: 'Agendar avaliação privativa',
    subtitle: 'Informe seu contato para que nosso concierge apresente os horários disponíveis.',
    submitLabel: 'Confirmar interesse',
    serviceOptions: [
      'Diagnóstico 3D',
      'Lumière Signature',
      'Concierge Privé',
      'Dúvida sobre protocolo específico',
    ],
    successTitle: 'Pré-agendamento registrado!',
    successMessage:
      'Nossa equipe concierge já preparou sua mensagem. Clique abaixo para escolher seu horário no WhatsApp.',
  },
  footer: {
    copyright: '© 2026 LUMIÈRE Atelier Dermatologia & Estética.',
    note: 'Modelo Editorial Light · MotionForge Pages',
  },
};
