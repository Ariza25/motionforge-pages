import {
  AnimatedCounter,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';
import type { MetricItem, MotionPreset } from '@/types/siteConfig';

interface MetricsBandProps {
  metrics: MetricItem[];
  preset: MotionPreset;
  compact?: boolean;
}

export function MetricsBand({ metrics, preset, compact = false }: MetricsBandProps) {
  return (
    <section className={compact ? 'py-6' : 'py-16 sm:py-20'}>
      <div className={compact ? '' : 'mx-auto max-w-6xl px-5 sm:px-8'}>
        <StaggerGroup
          preset={preset}
          className={`grid gap-4 ${
            compact ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {metrics.map((metric) => (
            <StaggerItem key={metric.label} preset={preset}>
              <div
                className={`h-full rounded-2xl border ${
                  compact ? 'p-4 text-center' : 'p-6'
                }`}
                style={{
                  borderColor: 'var(--mf-border)',
                  backgroundColor: 'var(--mf-surface)',
                }}
              >
                <p
                  className={`font-display font-extrabold tracking-tight ${
                    compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
                  }`}
                  style={{ color: 'var(--mf-accent)' }}
                >
                  <AnimatedCounter
                    value={metric.value}
                    prefix={metric.prefix}
                    suffix={metric.suffix}
                  />
                </p>
                <p className="mt-1.5 text-sm font-semibold">{metric.label}</p>
                {!compact && (
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--mf-text-muted)' }}>
                    {metric.detail}
                  </p>
                )}
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
