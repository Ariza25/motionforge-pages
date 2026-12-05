import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { LandingPageRenderer } from '@/components/LandingPageRenderer';
import { StudioDock } from '@/components/ui/StudioDock';
import { smoothScrollTo, useSmoothScroll } from '@/hooks/useSmoothScroll';
import { getPresetBySlug, SITE_PRESETS } from '@/presets';

function resolveInitialSlug(): string {
  const params = new URLSearchParams(window.location.search);
  const querySlug = params.get('preset');
  if (querySlug) return getPresetBySlug(querySlug).slug;

  const envSlug = import.meta.env.VITE_DEFAULT_PRESET as string | undefined;
  return getPresetBySlug(envSlug).slug;
}

export function App() {
  useSmoothScroll(true);

  const [activeSlug, setActiveSlug] = useState<string>(resolveInitialSlug);
  const activeConfig = getPresetBySlug(activeSlug);
  const showStudioBar = import.meta.env.VITE_SHOW_STUDIO_BAR !== 'false';

  const handleSelectPreset = (slug: string) => {
    setActiveSlug(slug);
    smoothScrollTo(0);
    const url = new URL(window.location.href);
    url.searchParams.set('preset', slug);
    window.history.replaceState({}, '', url);
  };

  useEffect(() => {
    const onPopState = () => setActiveSlug(resolveInitialSlug());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LandingPageRenderer config={activeConfig} />
      {showStudioBar && SITE_PRESETS.length > 1 && (
        <StudioDock
          presets={SITE_PRESETS}
          activeSlug={activeConfig.slug}
          onSelect={handleSelectPreset}
        />
      )}
    </MotionConfig>
  );
}
