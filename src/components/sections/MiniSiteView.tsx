import { lazy, Suspense, useRef } from 'react';
import { ArrowUpRight, CheckCircle2, MapPin, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  MagneticButton,
  SplitTextReveal,
  SpotlightCard,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';
import { FaqSection } from '@/components/sections/FaqSection';
import { FinalCtaSection } from '@/components/sections/FinalCtaSection';
import { MetricsBand } from '@/components/sections/MetricsBand';
import { Icon } from '@/components/ui/Icon';
import { MOTION_PROFILES } from '@/lib/motionProfiles';
import type { SiteConfig } from '@/types/siteConfig';

const LazyImmersiveCanvas = lazy(() =>
  import('@/components/three/ImmersiveCanvas').then((m) => ({
    default: m.ImmersiveCanvas,
  }))
);

interface MiniSiteViewProps {
  config: SiteConfig;
  onOpenModal: (service?: string) => void;
}

export function MiniSiteView({ config, onOpenModal }: MiniSiteViewProps) {
  const prefersReduced = useReducedMotion();
  const profile = MOTION_PROFILES[config.motionPreset];
  const progressRef = useRef(0.15);
  const mini = config.miniSite;

  if (!mini) return null;

  return (
    <main className="mx-auto max-w-3xl px-5 pb-10 pt-10 sm:px-6 sm:pt-14">
      {/* Compact Architectural Identity Header + Live Interactive 3D Viewport */}
      <motion.section
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: profile.duration, ease: profile.ease }}
      >
        <SpotlightCard className="overflow-hidden">
          {config.immersive3D?.enabled && (
            <div
              className="relative h-56 w-full border-b sm:h-64"
              style={{
                borderColor: 'var(--mf-border)',
                background:
                  'radial-gradient(circle at 50% 45%, var(--mf-glow-1), var(--mf-bg) 78%)',
              }}
            >
              <Suspense fallback={null}>
                <LazyImmersiveCanvas
                  config={config}
                  progressRef={progressRef}
                  compact
                />
              </Suspense>
              <span
                className="font-mono-code pointer-events-none absolute left-4 top-4 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-widest backdrop-blur-md"
                style={{
                  borderColor: 'var(--mf-border)',
                  backgroundColor: 'color-mix(in srgb, var(--mf-surface) 76%, transparent)',
                  color: 'var(--mf-accent)',
                }}
              >
                3D Interativo · Mova o cursor
              </span>
            </div>
          )}

          <div className="p-6 sm:p-9">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-2xl font-extrabold shadow-lg"
                  style={{
                    backgroundColor: 'var(--mf-accent)',
                    color: 'var(--mf-accent-text)',
                  }}
                >
                  {config.brand.mark}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                      {config.brand.name}
                    </span>
                    <CheckCircle2
                      className="h-4 w-4"
                      style={{ color: 'var(--mf-accent)' }}
                      aria-label="Perfil verificado"
                    />
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'var(--mf-text-muted)' }}>
                    {config.brand.role || config.brand.tagline}
                  </p>
                  {config.brand.location && (
                    <p
                      className="mt-1 inline-flex items-center gap-1 text-xs"
                      style={{ color: 'var(--mf-text-muted)' }}
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {config.brand.location}
                    </p>
                  )}
                </div>
              </div>

              {config.brand.availabilityText && (
                <span
                  className="font-mono-code inline-flex self-start items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider sm:self-auto"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--mf-accent) 40%, var(--mf-border))',
                    backgroundColor: 'var(--mf-accent-soft)',
                    color: 'var(--mf-accent)',
                  }}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: 'var(--mf-accent)' }}
                  />
                  {config.brand.availabilityText}
                </span>
              )}
            </div>

            <h1 className="font-display mt-7 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl">
              <SplitTextReveal
                text={config.hero.headline}
                highlightWord={config.hero.highlightWord}
                preset={config.motionPreset}
              />
            </h1>

            <p className="mt-4 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--mf-text-muted)' }}>
              {mini.bio}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <MagneticButton
                onClick={() => onOpenModal()}
                className="px-6 py-3.5 text-sm"
              >
                {config.hero.primaryCta.label}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>
              {config.brand.instagramHandle && (
                <a
                  href={`mailto:${config.brand.email}`}
                  className="inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-medium transition-opacity hover:opacity-80"
                  style={{
                    borderColor: 'var(--mf-border)',
                    backgroundColor: 'var(--mf-bg)',
                    color: 'var(--mf-text)',
                  }}
                >
                  {config.brand.instagramHandle}
                </a>
              )}
            </div>
          </div>
        </SpotlightCard>
      </motion.section>

      {/* Metrics Compact Strip */}
      <MetricsBand metrics={config.metrics} preset={config.motionPreset} compact />

      {/* Direct High-Conversion Action Links */}
      <section aria-label="Ações rápidas" className="py-4">
        <StaggerGroup preset={config.motionPreset} className="grid gap-3.5 sm:grid-cols-2">
          {mini.actions.map((card) => {
            const inner = (
              <SpotlightCard className="group flex h-full items-start justify-between gap-4 p-5 transition-transform duration-200 hover:-translate-y-0.5">
                <div className="flex items-start gap-3.5">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: card.featured
                        ? 'var(--mf-accent)'
                        : 'var(--mf-accent-soft)',
                      color: card.featured
                        ? 'var(--mf-accent-text)'
                        : 'var(--mf-accent)',
                    }}
                  >
                    <Icon name={card.icon} className="h-5 w-5" />
                  </span>
                  <div className="text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base font-bold">{card.title}</h2>
                      {card.badge && (
                        <span
                          className="font-mono-code rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                          style={{
                            backgroundColor: 'var(--mf-accent-soft)',
                            color: 'var(--mf-accent)',
                          }}
                        >
                          {card.badge}
                        </span>
                      )}
                    </div>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: 'var(--mf-text-muted)' }}
                    >
                      {card.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </SpotlightCard>
            );

            return (
              <StaggerItem key={card.id} preset={config.motionPreset}>
                {card.action === 'modal' ? (
                  <button
                    type="button"
                    onClick={() => onOpenModal(card.title)}
                    className="w-full cursor-pointer text-left"
                  >
                    {inner}
                  </button>
                ) : (
                  <a
                    href={card.href || '#projetos'}
                    target={card.href?.startsWith('http') ? '_blank' : undefined}
                    rel={card.href?.startsWith('http') ? 'noreferrer' : undefined}
                    className="block w-full"
                  >
                    {inner}
                  </a>
                )}
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>

      {/* Featured Portfolio / Cases Showcase */}
      <section id="projetos" className="py-8">
        <div className="mb-5 flex items-center justify-between">
          <p
            className="font-mono-code inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: 'var(--mf-accent)' }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {mini.projectsTitle}
          </p>
        </div>

        <StaggerGroup preset={config.motionPreset} className="grid gap-4 sm:grid-cols-2">
          {mini.projects.map((project) => (
            <StaggerItem key={project.id} preset={config.motionPreset}>
              <article
                className="group relative overflow-hidden rounded-3xl border p-6 transition-transform duration-300 hover:-translate-y-1"
                style={{
                  borderColor: 'var(--mf-border)',
                  backgroundColor: 'var(--mf-surface)',
                }}
              >
                <div
                  aria-hidden="true"
                  className="mb-5 h-28 w-full rounded-2xl p-4 transition-transform duration-500 group-hover:scale-[1.02]"
                  style={{
                    background: `linear-gradient(135deg, ${project.gradientFrom}, ${project.gradientTo})`,
                  }}
                >
                  <span className="font-mono-code inline-flex rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                    {project.category}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-bold tracking-tight">
                    {project.title}
                  </h3>
                  <span
                    className="font-mono-code shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--mf-accent-soft)',
                      color: 'var(--mf-accent)',
                    }}
                  >
                    {project.metric}
                  </span>
                </div>
                <p
                  className="mt-2 text-xs leading-relaxed"
                  style={{ color: 'var(--mf-text-muted)' }}
                >
                  {project.summary}
                </p>
              </article>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      <FaqSection config={config} compact />
      <FinalCtaSection config={config} onOpenModal={() => onOpenModal()} compact />
    </main>
  );
}
