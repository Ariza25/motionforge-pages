import { useEffect, useState } from 'react';
import {
  AmbientBackdrop,
  ScrollProgressBar,
} from '@/components/motion/MotionPrimitives';
import { BentoGridSection } from '@/components/sections/BentoGridSection';
import { CatalogSection } from '@/components/sections/CatalogSection';
import { FaqSection } from '@/components/sections/FaqSection';
import { FinalCtaSection } from '@/components/sections/FinalCtaSection';
import { MarqueeStrip } from '@/components/sections/MarqueeStrip';
import { MetricsBand } from '@/components/sections/MetricsBand';
import { Navbar } from '@/components/sections/Navbar';
import { ProcessSection } from '@/components/sections/ProcessSection';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { ScrollytellingStage } from '@/components/three/ScrollytellingStage';
import { LeadModal } from '@/components/ui/LeadModal';
import { applySiteTheme } from '@/lib/themeEngine';
import type { DeviceFinishOption, SiteConfig } from '@/types/siteConfig';

interface LandingPageRendererProps {
  config: SiteConfig;
}

export function LandingPageRenderer({ config }: LandingPageRendererProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<string | undefined>(undefined);
  const [activeFinish, setActiveFinish] = useState<DeviceFinishOption>(
    config.immersive3D.finishes[0]
  );

  useEffect(() => {
    applySiteTheme(config);
  }, [config]);

  const openModal = (service?: string) => {
    setSelectedService(service);
    setModalOpen(true);
  };

  return (
    <div className="relative min-h-dvh">
      <ScrollProgressBar />
      <AmbientBackdrop />

      <Navbar
        config={config}
        onOpenModal={() => openModal(`iPhone 16 Pro Max (${activeFinish.name})`)}
      />

      <main>
        <ScrollytellingStage
          config={config}
          activeFinish={activeFinish}
          onSelectFinish={setActiveFinish}
          onOpenModal={openModal}
        />
        {config.marquee && <MarqueeStrip marquee={config.marquee} />}
        <MetricsBand metrics={config.metrics} preset={config.motionPreset} />
        <CatalogSection config={config} onSelectProduct={(item) => openModal(item)} />
        <BentoGridSection config={config} />
        <ProcessSection config={config} />
        <TestimonialsSection config={config} />
        <FaqSection config={config} />
        <FinalCtaSection
          config={config}
          onOpenModal={() => openModal(`iPhone 16 Pro Max (${activeFinish.name})`)}
        />
      </main>

      <LeadModal
        config={config}
        open={modalOpen}
        preselectedService={selectedService}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
