import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { LandingPageRenderer } from '@/components/LandingPageRenderer';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { getPresetBySlug } from '@/presets';

function resolveSlug(): string {
  const params = new URLSearchParams(window.location.search);
  const querySlug = params.get('preset');
  if (querySlug) return getPresetBySlug(querySlug).slug;

  const envSlug = import.meta.env.VITE_DEFAULT_PRESET as string | undefined;
  return getPresetBySlug(envSlug).slug;
}

export function App() {
  useSmoothScroll(true);

  const [activeSlug, setActiveSlug] = useState<string>(resolveSlug);
  const activeConfig = getPresetBySlug(activeSlug);

  useEffect(() => {
    const onPopState = () => setActiveSlug(resolveSlug());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LandingPageRenderer config={activeConfig} />
    </MotionConfig>
  );
}
