import type { SiteConfig, TypographyPreset } from '@/types/siteConfig';

const FONT_STACKS: Record<TypographyPreset, { display: string; body: string }> = {
  'sans-tech': {
    display: "'Syne', 'Plus Jakarta Sans', system-ui, sans-serif",
    body: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
  },
  'editorial-serif': {
    display: "'Cormorant Garamond', Georgia, serif",
    body: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
  },
  'geometric-bold': {
    display: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
    body: "'Inter', system-ui, sans-serif",
  },
};

export function applySiteTheme(config: SiteConfig): void {
  const root = document.documentElement;
  const { theme, typography, seo } = config;
  const fonts = FONT_STACKS[typography];

  root.style.setProperty('--mf-bg', theme.bg);
  root.style.setProperty('--mf-surface', theme.surface);
  root.style.setProperty('--mf-surface-elevated', theme.surfaceElevated);
  root.style.setProperty('--mf-border', theme.border);
  root.style.setProperty('--mf-text', theme.text);
  root.style.setProperty('--mf-text-muted', theme.textMuted);
  root.style.setProperty('--mf-accent', theme.accent);
  root.style.setProperty('--mf-accent-text', theme.accentText);
  root.style.setProperty('--mf-accent-soft', theme.accentSoft);
  root.style.setProperty('--mf-glow-1', theme.glowPrimary);
  root.style.setProperty('--mf-glow-2', theme.glowSecondary);
  root.style.setProperty('--mf-font-display', fonts.display);
  root.style.setProperty('--mf-font-body', fonts.body);
  root.style.colorScheme = theme.mode;

  document.title = seo.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', seo.description);
  }
}
