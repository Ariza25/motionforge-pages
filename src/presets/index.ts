import type { SiteConfig } from '@/types/siteConfig';
import { auraStudioPreset } from './auraStudio';
import { lumiereAtelierPreset } from './lumiereAtelier';
import { rafaelMiniSitePreset } from './rafaelMiniSite';
// @PRESETS_IMPORTS

export const SITE_PRESETS: SiteConfig[] = [
  auraStudioPreset,
  lumiereAtelierPreset,
  rafaelMiniSitePreset,
  // @PRESETS_LIST
];

export function getPresetBySlug(slug?: string | null): SiteConfig {
  if (!slug) return SITE_PRESETS[0];
  return SITE_PRESETS.find((preset) => preset.slug === slug) ?? SITE_PRESETS[0];
}
