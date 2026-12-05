import type { SiteConfig } from '@/types/siteConfig';
import { verticeMobilePreset } from './verticeMobile';
// @PRESETS_IMPORTS

export const SITE_PRESETS: SiteConfig[] = [
  verticeMobilePreset,
  // @PRESETS_LIST
];

export function getPresetBySlug(slug?: string | null): SiteConfig {
  if (!slug) return SITE_PRESETS[0];
  return SITE_PRESETS.find((preset) => preset.slug === slug) ?? SITE_PRESETS[0];
}
