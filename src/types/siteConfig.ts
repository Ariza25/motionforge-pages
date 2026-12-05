export type LayoutMode = 'landing' | 'minisite';
export type MotionPreset = 'kinetic' | 'editorial' | 'snappy';
export type TypographyPreset = 'sans-tech' | 'editorial-serif' | 'geometric-bold';
export type SceneArchetype = 'spatial-monolith' | 'botanical-prism' | 'architect-cube';

export type IconName =
  | 'sparkles'
  | 'zap'
  | 'shield'
  | 'layers'
  | 'bar-chart'
  | 'globe'
  | 'clock'
  | 'award'
  | 'message-circle'
  | 'calendar'
  | 'arrow-up-right'
  | 'compass'
  | 'palette'
  | 'cpu'
  | 'check-circle'
  | 'briefcase'
  | 'map-pin'
  | 'phone'
  | 'file-text'
  | 'star';

export interface ThemeTokens {
  mode: 'dark' | 'light';
  bg: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentText: string;
  accentSoft: string;
  glowPrimary: string;
  glowSecondary: string;
}

export interface BrandConfig {
  name: string;
  mark: string;
  tagline: string;
  role?: string;
  location?: string;
  availabilityText?: string;
  whatsappNumber?: string;
  email: string;
  instagramHandle?: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface ScrollytellingChapter {
  id: string;
  tag: string;
  eyebrow: string;
  title: string;
  highlightWord?: string;
  description: string;
  align: 'left' | 'right' | 'center';
  statValue?: string;
  statLabel?: string;
  specs?: string[];
  ctaLabel?: string;
}

export interface Immersive3DConfig {
  enabled: boolean;
  archetype: SceneArchetype;
  /** Opcional: passe './models/produto.glb' para substituir a escultura procedural por qualquer modelo 3D (Blender/Spline) */
  modelUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  emissiveColor: string;
  metalness: number;
  roughness: number;
  rimLightColor: string;
  particleColor: string;
  scrollHint: string;
  chapters: [
    ScrollytellingChapter,
    ScrollytellingChapter,
    ScrollytellingChapter,
    ScrollytellingChapter,
  ];
}

export interface HeroConfig {
  eyebrow: string;
  headline: string;
  highlightWord: string;
  subheadline: string;
  primaryCta: {
    label: string;
    action: 'modal' | 'scroll' | 'link';
    target?: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
  };
  trustBadges: string[];
  visualCard: {
    badge: string;
    title: string;
    subtitle: string;
    metricValue: string;
    metricLabel: string;
    highlights: { label: string; value: string }[];
  };
}

export interface MarqueeConfig {
  label: string;
  items: string[];
}

export interface MetricItem {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  detail: string;
}

export interface BentoFeature {
  id: string;
  icon: IconName;
  eyebrow: string;
  title: string;
  description: string;
  span?: 'wide' | 'tall' | 'normal';
  metric?: string;
  tags?: string[];
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  deliverable: string;
}

export interface PricingTier {
  id: string;
  name: string;
  badge?: string;
  description: string;
  priceMonthly: string;
  priceOneTime: string;
  featured?: boolean;
  ctaLabel: string;
  features: string[];
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  company: string;
  result: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface MiniSiteActionCard {
  id: string;
  icon: IconName;
  title: string;
  subtitle: string;
  badge?: string;
  featured?: boolean;
  action: 'modal' | 'link';
  href?: string;
}

export interface MiniSiteProject {
  id: string;
  category: string;
  title: string;
  metric: string;
  summary: string;
  gradientFrom: string;
  gradientTo: string;
}

export interface SiteConfig {
  slug: string;
  presetLabel: string;
  niche: string;
  layoutMode: LayoutMode;
  motionPreset: MotionPreset;
  typography: TypographyPreset;
  theme: ThemeTokens;
  seo: {
    title: string;
    description: string;
  };
  brand: BrandConfig;
  navigation: NavLink[];
  immersive3D?: Immersive3DConfig;
  hero: HeroConfig;
  marquee?: MarqueeConfig;
  metrics: MetricItem[];
  bento?: {
    id: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    items: BentoFeature[];
  };
  process?: {
    id: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: ProcessStep[];
  };
  pricing?: {
    id: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    billingToggleLabels: [string, string];
    tiers: PricingTier[];
  };
  testimonials?: {
    id: string;
    eyebrow: string;
    title: string;
    items: TestimonialItem[];
  };
  miniSite?: {
    bio: string;
    actions: MiniSiteActionCard[];
    projectsTitle: string;
    projects: MiniSiteProject[];
  };
  faq: {
    id: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    items: FaqItem[];
  };
  finalCta: {
    eyebrow: string;
    title: string;
    subtitle: string;
    buttonLabel: string;
    guarantee: string;
  };
  modal: {
    title: string;
    subtitle: string;
    submitLabel: string;
    serviceOptions: string[];
    successTitle: string;
    successMessage: string;
  };
  footer: {
    copyright: string;
    note: string;
  };
}
