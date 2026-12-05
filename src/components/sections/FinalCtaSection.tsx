import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import {
  MagneticButton,
  Reveal,
  SpotlightCard,
} from '@/components/motion/MotionPrimitives';
import type { SiteConfig } from '@/types/siteConfig';

interface FinalCtaSectionProps {
  config: SiteConfig;
  onOpenModal: () => void;
  compact?: boolean;
}

export function FinalCtaSection({ config, onOpenModal, compact = false }: FinalCtaSectionProps) {
  const isSerif = config.typography === 'editorial-serif';

  return (
    <>
      <section className={compact ? 'py-8' : 'py-16 sm:py-24'}>
        <div className={compact ? '' : 'mx-auto max-w-6xl px-5 sm:px-8'}>
          <Reveal preset={config.motionPreset}>
            <SpotlightCard className="relative overflow-hidden p-8 text-center sm:p-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full blur-[100px]"
                style={{ background: 'var(--mf-glow-1)' }}
              />
              <p
                className="font-mono-code relative z-10 text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: 'var(--mf-accent)' }}
              >
                {config.finalCta.eyebrow}
              </p>
              <h2
                className={`font-display relative z-10 mx-auto mt-4 max-w-2xl tracking-tight ${
                  compact
                    ? 'text-2xl font-bold sm:text-3xl'
                    : isSerif
                      ? 'text-4xl font-semibold leading-[1.06] sm:text-5xl'
                      : 'text-3xl font-extrabold leading-[1.08] sm:text-5xl'
                }`}
              >
                {config.finalCta.title}
              </h2>
              <p
                className="relative z-10 mx-auto mt-4 max-w-xl text-sm leading-relaxed sm:text-base"
                style={{ color: 'var(--mf-text-muted)' }}
              >
                {config.finalCta.subtitle}
              </p>

              <div className="relative z-10 mt-8 flex flex-col items-center justify-center gap-4">
                <MagneticButton onClick={onOpenModal} className="px-8 py-4 text-sm sm:text-base">
                  {config.finalCta.buttonLabel}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
                <p
                  className="inline-flex items-center gap-2 text-xs"
                  style={{ color: 'var(--mf-text-muted)' }}
                >
                  <ShieldCheck className="h-4 w-4" style={{ color: 'var(--mf-accent)' }} aria-hidden="true" />
                  <span>{config.finalCta.guarantee}</span>
                </p>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>

      <footer
        className="border-t pb-24 pt-10 text-xs sm:pb-24"
        style={{
          borderColor: 'var(--mf-border)',
          color: 'var(--mf-text-muted)',
        }}
      >
        <div
          className={`flex flex-col items-center justify-between gap-3 sm:flex-row ${
            compact ? 'mx-auto max-w-3xl px-5' : 'mx-auto max-w-6xl px-5 sm:px-8'
          }`}
        >
          <p>{config.footer.copyright}</p>
          <p className="font-mono-code opacity-80">{config.footer.note}</p>
        </div>
      </footer>
    </>
  );
}
