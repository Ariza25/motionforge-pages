import type { MarqueeConfig } from '@/types/siteConfig';

interface MarqueeStripProps {
  marquee: MarqueeConfig;
}

export function MarqueeStrip({ marquee }: MarqueeStripProps) {
  const repeated = [...marquee.items, ...marquee.items];

  return (
    <section
      aria-label={marquee.label}
      className="mf-marquee-wrap relative overflow-hidden border-y py-6"
      style={{
        borderColor: 'var(--mf-border)',
        backgroundColor: 'color-mix(in srgb, var(--mf-surface) 60%, transparent)',
      }}
    >
      <p
        className="font-mono-code mb-4 text-center text-[11px] font-medium uppercase tracking-[0.22em]"
        style={{ color: 'var(--mf-text-muted)' }}
      >
        {marquee.label}
      </p>

      <div
        className="relative overflow-hidden"
        style={{
          maskImage: 'linear-gradient(90deg, transparent, black 10%, black 90%, transparent)',
        }}
      >
        <div className="mf-marquee-track gap-10">
          {repeated.map((item, idx) => (
            <div
              key={`${item}-${idx}`}
              className="flex shrink-0 items-center gap-10 text-sm font-semibold tracking-wide opacity-80 sm:text-base"
            >
              <span className="font-display">{item}</span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: 'var(--mf-accent)' }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
