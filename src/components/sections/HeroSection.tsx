import { ArrowDownRight, ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import {
  MagneticButton,
  SplitTextReveal,
  SpotlightCard,
} from '@/components/motion/MotionPrimitives';
import { MOTION_PROFILES } from '@/lib/motionProfiles';
import type { SiteConfig } from '@/types/siteConfig';

interface HeroSectionProps {
  config: SiteConfig;
  onOpenModal: () => void;
}

export function HeroSection({ config, onOpenModal }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const profile = MOTION_PROFILES[config.motionPreset];
  const isSerif = config.typography === 'editorial-serif';

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const cardY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : -42]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden pb-16 pt-32 sm:pb-24 sm:pt-40"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Copy Column */}
        <div className="lg:col-span-7">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: profile.ease }}
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium"
            style={{
              borderColor: 'var(--mf-border)',
              backgroundColor: 'var(--mf-surface)',
              color: 'var(--mf-text)',
            }}
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--mf-accent)' }} aria-hidden="true" />
            <span className="font-mono-code uppercase tracking-wider">{config.hero.eyebrow}</span>
          </motion.div>

          <h1
            className={`font-display mt-6 tracking-tight ${
              isSerif
                ? 'text-5xl font-semibold leading-[1.02] sm:text-6xl lg:text-[4.35rem]'
                : 'text-4xl font-extrabold leading-[1.04] sm:text-5xl lg:text-[3.75rem]'
            }`}
          >
            <SplitTextReveal
              text={config.hero.headline}
              highlightWord={config.hero.highlightWord}
              preset={config.motionPreset}
              italicHighlight={isSerif}
            />
          </h1>

          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: profile.duration, delay: 0.22, ease: profile.ease }}
            className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg"
            style={{ color: 'var(--mf-text-muted)' }}
          >
            {config.hero.subheadline}
          </motion.p>

          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: profile.duration, delay: 0.34, ease: profile.ease }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticButton onClick={onOpenModal} className="px-7 py-4 text-sm sm:text-base">
              {config.hero.primaryCta.label}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </MagneticButton>

            {config.hero.secondaryCta && (
              <MagneticButton
                href={config.hero.secondaryCta.href}
                variant="secondary"
                className="px-6 py-4 text-sm sm:text-base"
              >
                {config.hero.secondaryCta.label}
                <ArrowDownRight className="h-4 w-4 opacity-70" aria-hidden="true" />
              </MagneticButton>
            )}
          </motion.div>

          <motion.ul
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.48 }}
            className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium sm:text-sm"
            style={{ color: 'var(--mf-text-muted)' }}
          >
            {config.hero.trustBadges.map((badge) => (
              <li key={badge} className="inline-flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: 'var(--mf-accent)' }}
                  aria-hidden="true"
                />
                <span>{badge}</span>
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Interactive Motion Showcase Visual Column */}
        <motion.div
          style={{ y: cardY }}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: profile.duration + 0.1, delay: 0.2, ease: profile.ease }}
          className="lg:col-span-5"
        >
          <SpotlightCard className="p-6 sm:p-7 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <span
                className="font-mono-code inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: 'var(--mf-accent-soft)',
                  color: 'var(--mf-accent)',
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--mf-accent)' }}
                />
                {config.hero.visualCard.badge}
              </span>
              <span className="font-mono-code text-xs opacity-50">LIVE · 60 FPS</span>
            </div>

            <div className="mt-6">
              <p className="font-display text-2xl font-bold tracking-tight">
                {config.hero.visualCard.title}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--mf-text-muted)' }}>
                {config.hero.visualCard.subtitle}
              </p>
            </div>

            {/* Dynamic animated metric block */}
            <div
              className="mt-6 rounded-2xl border p-5"
              style={{
                borderColor: 'var(--mf-border)',
                backgroundColor: 'var(--mf-surface-elevated)',
              }}
            >
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono-code text-[11px] uppercase tracking-widest opacity-60">
                    {config.hero.visualCard.metricLabel}
                  </p>
                  <p
                    className="font-display mt-1 text-4xl font-extrabold tracking-tight"
                    style={{ color: 'var(--mf-accent)' }}
                  >
                    {config.hero.visualCard.metricValue}
                  </p>
                </div>

                {/* Animated kinetic bar chart */}
                <div className="flex h-12 items-end gap-1.5" aria-hidden="true">
                  {[38, 56, 44, 72, 65, 92, 100].map((height, idx) => (
                    <motion.span
                      key={idx}
                      className="w-2 rounded-full"
                      style={{
                        backgroundColor:
                          idx >= 5 ? 'var(--mf-accent)' : 'var(--mf-border)',
                      }}
                      initial={prefersReduced ? { height: `${height}%` } : { height: '14%' }}
                      animate={{ height: `${height}%` }}
                      transition={{
                        duration: 0.7,
                        delay: 0.35 + idx * 0.06,
                        ease: profile.ease,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Mini KPI highlights */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              {config.hero.visualCard.highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border px-4 py-3"
                  style={{
                    borderColor: 'var(--mf-border)',
                    backgroundColor: 'var(--mf-bg)',
                  }}
                >
                  <p className="font-mono-code text-[10px] uppercase tracking-wider opacity-60">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-bold">{item.value}</p>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}
