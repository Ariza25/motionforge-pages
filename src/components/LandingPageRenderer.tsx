import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AmbientBackdrop,
  ScrollProgressBar,
} from '@/components/motion/MotionPrimitives';
import { BentoGridSection } from '@/components/sections/BentoGridSection';
import { FaqSection } from '@/components/sections/FaqSection';
import { FinalCtaSection } from '@/components/sections/FinalCtaSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { MarqueeStrip } from '@/components/sections/MarqueeStrip';
import { MetricsBand } from '@/components/sections/MetricsBand';
import { MiniSiteView } from '@/components/sections/MiniSiteView';
import { Navbar } from '@/components/sections/Navbar';
import { PricingSection } from '@/components/sections/PricingSection';
import { ProcessSection } from '@/components/sections/ProcessSection';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { ScrollytellingStage } from '@/components/three/ScrollytellingStage';
import { LeadModal } from '@/components/ui/LeadModal';
import { applySiteTheme } from '@/lib/themeEngine';
import type { SiteConfig } from '@/types/siteConfig';

interface LandingPageRendererProps {
  config: SiteConfig;
}

export function LandingPageRenderer({ config }: LandingPageRendererProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<string | undefined>(undefined);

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

      <AnimatePresence mode="wait">
        <motion.div
          key={config.slug}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
        >
          {config.layoutMode === 'minisite' ? (
            <MiniSiteView config={config} onOpenModal={openModal} />
          ) : (
            <>
              <Navbar config={config} onOpenModal={() => openModal()} />
              <main>
                {config.immersive3D?.enabled ? (
                  <ScrollytellingStage config={config} onOpenModal={() => openModal()} />
                ) : (
                  <HeroSection config={config} onOpenModal={() => openModal()} />
                )}
                {config.marquee && <MarqueeStrip marquee={config.marquee} />}
                <MetricsBand metrics={config.metrics} preset={config.motionPreset} />
                <BentoGridSection config={config} />
                <ProcessSection config={config} />
                <PricingSection config={config} onSelectPlan={(plan) => openModal(plan)} />
                <TestimonialsSection config={config} />
                <FaqSection config={config} />
                <FinalCtaSection config={config} onOpenModal={() => openModal()} />
              </main>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <LeadModal
        config={config}
        open={modalOpen}
        preselectedService={selectedService}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
