import { useId } from 'react';
import { Reveal } from '@/components/motion/MotionPrimitives';
import type { SiteConfig } from '@/types/siteConfig';

interface FaqSectionProps {
  config: SiteConfig;
  compact?: boolean;
}

export function FaqSection({ config, compact = false }: FaqSectionProps) {
  const headingId = useId();
  const { id, eyebrow, title, subtitle, items } = config.faq;
  const isSerif = config.typography === 'editorial-serif';

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={compact ? 'py-10' : 'py-20 sm:py-28'}
    >
      <div className={compact ? '' : 'mx-auto max-w-4xl px-5 sm:px-8'}>
        <Reveal preset={config.motionPreset}>
          <p
            className="font-mono-code text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: 'var(--mf-accent)' }}
          >
            {eyebrow}
          </p>
          <h2
            id={headingId}
            className={`font-display mt-3 tracking-tight ${
              compact
                ? 'text-2xl font-bold'
                : isSerif
                  ? 'text-4xl font-semibold leading-[1.08] sm:text-5xl'
                  : 'text-3xl font-extrabold leading-[1.1] sm:text-4xl'
            }`}
          >
            {title}
          </h2>
          {!compact && (
            <p className="mt-3 text-base" style={{ color: 'var(--mf-text-muted)' }}>
              {subtitle}
            </p>
          )}
        </Reveal>

        <div className="mf-accordion mt-8 space-y-3">
          {items.map((item, index) => (
            <details key={item.question} open={index === 0}>
              <summary>{item.question}</summary>
              <div
                className="px-5 pb-5 pl-12 text-sm leading-relaxed"
                style={{ color: 'var(--mf-text-muted)' }}
              >
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
