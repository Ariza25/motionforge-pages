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
import { TradeInCalculator } from '@/components/sections/TradeInCalculator';
import { WatchBespokeSection } from '@/components/sections/WatchBespokeSection';
import { ScrollytellingStage } from '@/components/three/ScrollytellingStage';
import { FloatingWhatsApp } from '@/components/ui/FloatingWhatsApp';
import { LeadModal } from '@/components/ui/LeadModal';
import { applySiteTheme } from '@/lib/themeEngine';
import type { DeviceFinishOption, SiteConfig } from '@/types/siteConfig';

interface LandingPageRendererProps {
  config: SiteConfig;
}

export function LandingPageRenderer({ config }: LandingPageRendererProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<string | undefined>(undefined);
  const [selectedTradeIn, setSelectedTradeIn] = useState<string>('');
  const [activeFinish, setActiveFinish] = useState<DeviceFinishOption>(
    config.immersive3D.finishes[0]
  );

  useEffect(() => {
    applySiteTheme(config);
    setActiveFinish(config.immersive3D.finishes[0]);
  }, [config]);

  const openModal = (service?: string, extra?: string) => {
    setSelectedService(service);
    setSelectedTradeIn(extra ?? '');
    setModalOpen(true);
  };

  const defaultHeroItem = `${config.catalog.products[0]?.name || config.brand.name} (${activeFinish.name})`;

  return (
    <div className="relative min-h-dvh">
      <ScrollProgressBar />
      <AmbientBackdrop />

      <Navbar
        config={config}
        onOpenModal={() => openModal(defaultHeroItem)}
      />

      <main>
        <ScrollytellingStage
          config={config}
          activeFinish={activeFinish}
          onSelectFinish={setActiveFinish}
          onOpenModal={(item) => openModal(item)}
        />
        {config.marquee && <MarqueeStrip marquee={config.marquee} />}
        <MetricsBand metrics={config.metrics} preset={config.motionPreset} />
        <CatalogSection config={config} onSelectProduct={(item) => openModal(item)} />
        {config.interactiveTool === 'watch-bespoke' ? (
          <WatchBespokeSection
            config={config}
            activeFinishName={activeFinish.name}
            onReserveEdition={(edition, note) => openModal(edition, note)}
          />
        ) : (
          <TradeInCalculator
            config={config}
            onReserveTradeIn={(targetModel, tradeInSummary) =>
              openModal(targetModel, tradeInSummary)
            }
          />
        )}
        <BentoGridSection config={config} />
        <ProcessSection config={config} />
        <TestimonialsSection config={config} />
        <FaqSection config={config} />
        <FinalCtaSection
          config={config}
          onOpenModal={() => openModal(defaultHeroItem)}
        />
      </main>

      <FloatingWhatsApp onClick={() => openModal(defaultHeroItem)} />

      <LeadModal
        config={config}
        open={modalOpen}
        preselectedService={selectedService}
        preselectedTradeIn={selectedTradeIn}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
