import {
  Reveal,
  SpotlightCard,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';
import { Icon } from '@/components/ui/Icon';
import type { SiteConfig } from '@/types/siteConfig';

interface BentoGridSectionProps {
  config: SiteConfig;
}

export function BentoGridSection({ config }: BentoGridSectionProps) {
  if (!config.bento) return null;
  const { id, eyebrow, title, subtitle, items } = config.bento;
  const isSerif = config.typography === 'editorial-serif';

  return (
    <section id={id} className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal preset={config.motionPreset} className="max-w-2xl">
          <p
            className="font-mono-code text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: 'var(--mf-accent)' }}
          >
            {eyebrow}
          </p>
          <h2
            className={`font-display mt-3 tracking-tight ${
              isSerif
                ? 'text-4xl font-semibold leading-[1.08] sm:text-5xl'
                : 'text-3xl font-extrabold leading-[1.1] sm:text-4xl'
            }`}
          >
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed" style={{ color: 'var(--mf-text-muted)' }}>
            {subtitle}
          </p>
        </Reveal>

        <StaggerGroup
          preset={config.motionPreset}
          className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-6"
        >
          {items.map((item) => {
            const spanClass =
              item.span === 'wide'
                ? 'md:col-span-4'
                : item.span === 'tall'
                  ? 'md:col-span-2 md:row-span-2'
                  : 'md:col-span-2';

            return (
              <StaggerItem key={item.id} preset={config.motionPreset} className={spanClass}>
                <SpotlightCard className="mf-view-enhance flex h-full flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="flex h-11 w-11 items-center justify-center rounded-2xl border"
                        style={{
                          borderColor: 'var(--mf-border)',
                          backgroundColor: 'var(--mf-accent-soft)',
                          color: 'var(--mf-accent)',
                        }}
                      >
                        <Icon name={item.icon} className="h-5 w-5" />
                      </span>
                      {item.metric && (
                        <span
                          className="font-mono-code rounded-full border px-3 py-1 text-xs font-semibold"
                          style={{
                            borderColor: 'var(--mf-border)',
                            backgroundColor: 'var(--mf-surface-elevated)',
                            color: 'var(--mf-accent)',
                          }}
                        >
                          {item.metric}
                        </span>
                      )}
                    </div>

                    <p
                      className="font-mono-code mt-6 text-[11px] uppercase tracking-[0.18em]"
                      style={{ color: 'var(--mf-text-muted)' }}
                    >
                      {item.eyebrow}
                    </p>
                    <h3 className="font-display mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                      {item.title}
                    </h3>
                    <p
                      className="mt-3 text-sm leading-relaxed"
                      style={{ color: 'var(--mf-text-muted)' }}
                    >
                      {item.description}
                    </p>
                  </div>

                  {item.tags && item.tags.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono-code rounded-full border px-2.5 py-1 text-[11px]"
                          style={{
                            borderColor: 'var(--mf-border)',
                            color: 'var(--mf-text-muted)',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
