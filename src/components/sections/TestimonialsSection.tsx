import { Quote } from 'lucide-react';
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';
import type { SiteConfig } from '@/types/siteConfig';

interface TestimonialsSectionProps {
  config: SiteConfig;
}

export function TestimonialsSection({ config }: TestimonialsSectionProps) {
  if (!config.testimonials) return null;
  const { id, eyebrow, title, items } = config.testimonials;
  const isSerif = config.typography === 'editorial-serif';

  return (
    <section
      id={id}
      className="border-t py-20 sm:py-28"
      style={{ borderColor: 'var(--mf-border)' }}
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
        </Reveal>

        <StaggerGroup
          preset={config.motionPreset}
          className="mt-12 grid gap-5 md:grid-cols-3"
        >
          {items.map((item) => (
            <StaggerItem key={item.author} preset={config.motionPreset}>
              <figure
                className="flex h-full flex-col justify-between rounded-3xl border p-7"
                style={{
                  borderColor: 'var(--mf-border)',
                  backgroundColor: 'var(--mf-surface)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Quote
                      className="h-5 w-5"
                      style={{ color: 'var(--mf-accent)' }}
                      aria-hidden="true"
                    />
                    <span
                      className="font-mono-code rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--mf-accent-soft)',
                        color: 'var(--mf-accent)',
                      }}
                    >
                      {item.result}
                    </span>
                  </div>
                  <blockquote className="mt-5 text-sm leading-relaxed sm:text-[15px]">
                    “{item.quote}”
                  </blockquote>
                </div>

                <figcaption
                  className="mt-6 border-t pt-4"
                  style={{ borderColor: 'var(--mf-border)' }}
                >
                  <p className="text-sm font-bold">{item.author}</p>
                  <p className="text-xs" style={{ color: 'var(--mf-text-muted)' }}>
                    {item.role} · {item.company}
                  </p>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
