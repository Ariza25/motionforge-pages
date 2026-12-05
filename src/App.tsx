import { MotionConfig } from 'motion/react';
import { LandingPageRenderer } from '@/components/LandingPageRenderer';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { getPresetBySlug } from '@/presets';

export function App() {
  useSmoothScroll(true);

  const envSlug = import.meta.env.VITE_DEFAULT_PRESET as string | undefined;
  const activeConfig = getPresetBySlug(envSlug);

  return (
    <MotionConfig reducedMotion="user">
      <LandingPageRenderer config={activeConfig} />
    </MotionConfig>
  );
}
