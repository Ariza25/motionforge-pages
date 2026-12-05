import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import {
  MagneticButton,
  Reveal,
  SpotlightCard,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';
import type { SiteConfig } from '@/types/siteConfig';

interface PricingSectionProps {
  config: SiteConfig;
  onSelectPlan: (planName: string) => void;
}

export function PricingSection({ config, onSelectPlan }: PricingSectionProps) {
  const [mode, setMode] = useState<'oneTime' | 'monthly'>('oneTime');
  if (!config.pricing) return null;

  const { id, eyebrow, title, subtitle, billingToggleLabels, tiers } = config.pricing;
  const isSerif = config.typography === 'editorial-serif';

  return (
    <section id={id} className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal preset={config.motionPreset} className="max-w-xl">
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

          {/* Animated spring pill toggle */}
          <div
            role="group"
            aria-label="Modalidade de investimento"
            className="inline-flex self-start rounded-full border p-1 md:self-auto"
            style={{
              borderColor: 'var(--mf-border)',
              backgroundColor: 'var(--mf-surface)',
            }}
          >
            {(['oneTime', 'monthly'] as const).map((option, idx) => {
              const active = mode === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setMode(option)}
                  aria-pressed={active}
                  className="relative cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm"
                  style={{
                    color: active ? 'var(--mf-accent-text)' : 'var(--mf-text-muted)',
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId={`pricing-toggle-${config.slug}`}
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: 'var(--mf-accent)' }}
                    />
                  )}
                  <span className="relative z-10">{billingToggleLabels[idx]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <StaggerGroup
          preset={config.motionPreset}
          className="mt-12 grid gap-6 lg:grid-cols-3"
        >
          {tiers.map((tier) => (
            <StaggerItem key={tier.id} preset={config.motionPreset}>
              <SpotlightCard
                className="flex h-full flex-col justify-between p-7 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold">{tier.name}</h3>
                    {tier.badge && (
                      <span
                        className="font-mono-code rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                        style={{
                          backgroundColor: tier.featured
                            ? 'var(--mf-accent)'
                            : 'var(--mf-accent-soft)',
                          color: tier.featured
                            ? 'var(--mf-accent-text)'
                            : 'var(--mf-accent)',
                        }}
                      >
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--mf-text-muted)' }}>
                    {tier.description}
                  </p>

                  <div className="mt-6 flex items-baseline gap-2">
                    <motion.span
                      key={`${tier.id}-${mode}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className="font-display text-4xl font-extrabold tracking-tight"
                    >
                      {mode === 'oneTime' ? tier.priceOneTime : tier.priceMonthly}
                    </motion.span>
                    <span className="text-xs" style={{ color: 'var(--mf-text-muted)' }}>
                      {mode === 'oneTime' ? 'projeto fechado' : '/mês'}
                    </span>
                  </div>

                  <ul className="mt-7 space-y-3 border-t pt-6" style={{ borderColor: 'var(--mf-border)' }}>
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: 'var(--mf-accent)' }}
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <MagneticButton
                    onClick={() => onSelectPlan(tier.name)}
                    variant={tier.featured ? 'primary' : 'secondary'}
                    className="w-full px-6 py-3.5 text-sm"
                  >
                    {tier.ctaLabel}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </MagneticButton>
                </div>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
