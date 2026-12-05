import {
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';
import type { SiteConfig } from '@/types/siteConfig';

interface ProcessSectionProps {
  config: SiteConfig;
}

export function ProcessSection({ config }: ProcessSectionProps) {
  if (!config.process) return null;
  const { id, eyebrow, title, subtitle, steps } = config.process;
  const isSerif = config.typography === 'editorial-serif';

  return (
    <section
      id={id}
      className="border-y py-20 sm:py-28"
      style={{
        borderColor: 'var(--mf-border)',
        backgroundColor: 'color-mix(in srgb, var(--mf-surface) 45%, transparent)',
      }}
    >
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
          className="mt-12 grid gap-5 md:grid-cols-3"
        >
          {steps.map((step) => (
            <StaggerItem key={step.number} preset={config.motionPreset}>
              <article
                className="flex h-full flex-col justify-between rounded-3xl border p-7 transition-transform duration-300 hover:-translate-y-1"
                style={{
                  borderColor: 'var(--mf-border)',
                  backgroundColor: 'var(--mf-bg)',
                }}
              >
                <div>
                  <span
                    className="font-mono-code inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold"
                    style={{
                      backgroundColor: 'var(--mf-accent-soft)',
                      color: 'var(--mf-accent)',
                    }}
                  >
                    {step.number}
                  </span>
                  <h3 className="font-display mt-5 text-xl font-bold tracking-tight">
                    {step.title}
                  </h3>
                  <p
                    className="mt-3 text-sm leading-relaxed"
                    style={{ color: 'var(--mf-text-muted)' }}
                  >
                    {step.description}
                  </p>
                </div>

                <div
                  className="mt-6 border-t pt-4"
                  style={{ borderColor: 'var(--mf-border)' }}
                >
                  <p className="font-mono-code text-[11px] uppercase tracking-wider opacity-60">
                    Entregável
                  </p>
                  <p className="mt-1 text-xs font-semibold">{step.deliverable}</p>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
