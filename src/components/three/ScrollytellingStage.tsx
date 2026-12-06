import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import { MagneticButton } from '@/components/motion/MotionPrimitives';
import type { ViewOverrideMode } from '@/components/three/Smartphone3D';
import { smoothScrollTo } from '@/hooks/useSmoothScroll';
import type { DeviceFinishOption, SiteConfig } from '@/types/siteConfig';

const LazyImmersiveCanvas = lazy(() =>
  import('@/components/three/ImmersiveCanvas').then((m) => ({
    default: m.ImmersiveCanvas,
  }))
);

interface ScrollytellingStageProps {
  config: SiteConfig;
  activeFinish: DeviceFinishOption;
  onSelectFinish: (finish: DeviceFinishOption) => void;
  onOpenModal: (preselected?: string) => void;
}

const CHAPTER_JUMP_RATIOS = [0.02, 0.38, 0.65, 0.92];

export function ScrollytellingStage({
  config,
  activeFinish,
  onSelectFinish,
  onOpenModal,
}: ScrollytellingStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const prefersReduced = useReducedMotion();
  const [activeChapter, setActiveChapter] = useState(0);
  const [viewOverride, setViewOverride] = useState<ViewOverrideMode>('scroll');

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    progressRef.current = latest;
    const nextIdx =
      latest < 0.25 ? 0 : latest < 0.52 ? 1 : latest < 0.78 ? 2 : 3;

    setActiveChapter((prev) => {
      if (prev !== nextIdx && viewOverride !== 'scroll') {
        setViewOverride('scroll');
      }
      return prev === nextIdx ? prev : nextIdx;
    });
  });

  useEffect(() => {
    progressRef.current = 0;
    setActiveChapter(0);
    setViewOverride('scroll');
  }, [config.slug]);

  const scene3D = config.immersive3D;
  if (!scene3D?.enabled) return null;

  const chapter = scene3D.chapters[activeChapter] ?? scene3D.chapters[0];
  // Strictly alternate text side opposite to the 3D smartphone's world X zone:
  // Act 0 -> Text LEFT  (Phone RIGHT)
  // Act 1 -> Text RIGHT (Phone LEFT)
  // Act 2 -> Text LEFT  (Phone RIGHT - Exploded View)
  // Act 3 -> Text RIGHT (Phone LEFT  - Finale)
  const textOnRight = activeChapter === 1 || activeChapter === 3;
  const isExplodedActive =
    viewOverride === 'exploded' || (viewOverride === 'scroll' && activeChapter === 2);
  const isSerif = config.typography === 'editorial-serif';
  const defaultModalItem = `${config.catalog.products[0]?.name || config.brand.name} (${activeFinish.name})`;
  const toolAnchor =
    config.interactiveTool === 'watch-bespoke' ? '#atelier-bespoke' : '#simulador-troca';
  const toolCtaLabel =
    config.interactiveTool === 'watch-bespoke'
      ? 'Personalizar no Atelier'
      : 'Calcular Trade-In';

  const jumpToChapter = (chapterIndex: number) => {
    setViewOverride('scroll');
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const containerTop = rect.top + window.scrollY;
    const scrollable = Math.max(0, container.offsetHeight - window.innerHeight);
    const targetY = containerTop + scrollable * CHAPTER_JUMP_RATIOS[chapterIndex];
    smoothScrollTo(targetY);
  };

  if (prefersReduced) {
    return (
      <section id="top" className="relative pb-16 pt-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="relative h-[48vh] w-full">
            <Suspense fallback={null}>
              <LazyImmersiveCanvas
                config={config}
                activeFinish={activeFinish}
                progressRef={progressRef}
                viewOverride={viewOverride}
              />
            </Suspense>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {scene3D.chapters.map((ch, idx) => (
              <article
                key={ch.id}
                className="rounded-3xl border p-7"
                style={{
                  borderColor: 'var(--mf-border)',
                  backgroundColor: 'var(--mf-surface)',
                }}
              >
                <p
                  className="font-mono-code text-xs uppercase tracking-widest"
                  style={{ color: 'var(--mf-accent)' }}
                >
                  {ch.tag}
                </p>
                {idx === 0 ? (
                  <h1 className="font-display mt-3 text-3xl font-bold">{ch.title}</h1>
                ) : (
                  <h2 className="font-display mt-3 text-2xl font-bold">{ch.title}</h2>
                )}
                <p
                  className="mt-3 text-sm leading-relaxed"
                  style={{ color: 'var(--mf-text-muted)' }}
                >
                  {ch.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="top"
      ref={containerRef}
      aria-label="Experiência Scrollytelling 3D em tela cheia"
      className="relative h-[420vh] w-full"
    >
      {/* Full-Bleed Infinite Obsidian Cinema Stage (No boxes around the 3D phone!) */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Layer 0: Full-Viewport WebGL 3D Canvas */}
        <div className="absolute inset-0 z-0">
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center">
                <div
                  className="h-64 w-64 animate-pulse rounded-full blur-3xl opacity-45"
                  style={{ background: 'var(--mf-glow-1)' }}
                />
              </div>
            }
          >
            <LazyImmersiveCanvas
              config={config}
              activeFinish={activeFinish}
              progressRef={progressRef}
              viewOverride={viewOverride}
            />
          </Suspense>
        </div>

        {/* Layer 1: Directional Ambient Contrast Scrim (softly frames the text half without dimming the 3D phone) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] transition-opacity duration-500"
          style={{
            background: textOnRight
              ? 'linear-gradient(270deg, rgba(8,8,10,0.88) 0%, rgba(8,8,10,0.58) 42%, rgba(8,8,10,0.0) 68%)'
              : 'linear-gradient(90deg, rgba(8,8,10,0.88) 0%, rgba(8,8,10,0.58) 42%, rgba(8,8,10,0.0) 68%)',
          }}
        />
        {/* Mobile bottom readability gradient (phone sits cleanly in upper 44% on mobile) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[58%] lg:hidden"
          style={{
            background:
              'linear-gradient(0deg, rgba(8,8,10,0.96) 0%, rgba(8,8,10,0.86) 65%, rgba(8,8,10,0) 100%)',
          }}
        />

        {/* Layer 2: Single Active Editorial Act (Positioned strictly opposite the 3D phone) */}
        <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl items-end px-5 pb-24 pt-24 sm:px-8 lg:items-center lg:pb-20">
          <div
            className={`w-full max-w-[30rem] transition-all duration-300 ${
              textOnRight ? 'lg:ml-auto' : 'lg:mr-auto'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <span
                  className="font-mono-code inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--mf-accent) 45%, var(--mf-border))',
                    backgroundColor: 'color-mix(in srgb, var(--mf-surface) 74%, transparent)',
                    color: 'var(--mf-accent)',
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {chapter.eyebrow}
                </span>

                {activeChapter === 0 ? (
                  <h1
                    className={`font-display mt-5 ${
                      isSerif
                        ? 'text-5xl font-semibold leading-[0.98] tracking-[-0.02em] sm:text-6xl lg:text-[4.3rem]'
                        : 'text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-5xl lg:text-[3.55rem]'
                    }`}
                  >
                    {chapter.title}
                  </h1>
                ) : (
                  <h2
                    className={`font-display mt-5 ${
                      isSerif
                        ? 'text-4xl font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-[3.7rem]'
                        : 'text-3xl font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-5xl lg:text-[3.15rem]'
                    }`}
                  >
                    {chapter.title}
                  </h2>
                )}

                <p
                  className="mt-4 text-sm leading-relaxed sm:text-base"
                  style={{ color: 'var(--mf-text-muted)' }}
                >
                  {chapter.description}
                </p>

                {(chapter.statValue || (chapter.specs && chapter.specs.length > 0)) && (
                  <div className="mt-5 space-y-3">
                    {chapter.statValue && (
                      <div className="inline-flex items-baseline gap-3">
                        <span
                          className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
                          style={{ color: 'var(--mf-accent)' }}
                        >
                          {chapter.statValue}
                        </span>
                        {chapter.statLabel && (
                          <span className="font-mono-code text-[11px] uppercase tracking-wider opacity-75">
                            {chapter.statLabel}
                          </span>
                        )}
                      </div>
                    )}

                    {chapter.specs && chapter.specs.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {chapter.specs.map((spec) => (
                          <span
                            key={spec}
                            className="font-mono-code rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md"
                            style={{
                              borderColor: 'var(--mf-border)',
                              backgroundColor:
                                'color-mix(in srgb, var(--mf-surface) 68%, transparent)',
                              color: 'var(--mf-text)',
                            }}
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <MagneticButton
                    onClick={() => onOpenModal(defaultModalItem)}
                    className="px-6 py-3.5 text-sm sm:text-base"
                  >
                    {chapter.ctaLabel || config.hero.primaryCta.label}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </MagneticButton>

                  {activeChapter < 3 ? (
                    <MagneticButton
                      onClick={() => jumpToChapter(activeChapter + 1)}
                      variant="secondary"
                      className="px-5 py-3.5 text-sm"
                    >
                      {activeChapter === 0 ? scene3D.scrollHint : 'Próximo ato'}
                      <ArrowDown className="h-4 w-4 opacity-75" aria-hidden="true" />
                    </MagneticButton>
                  ) : (
                    <MagneticButton
                      onClick={() => smoothScrollTo(toolAnchor)}
                      variant="secondary"
                      className="px-5 py-3.5 text-sm"
                    >
                      {toolCtaLabel}
                      <ArrowDown className="h-4 w-4 opacity-75" aria-hidden="true" />
                    </MagneticButton>
                  )}
                </div>

                {activeChapter === 0 && config.hero.trustBadges.length >= 2 && (
                  <div
                    className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs"
                    style={{ color: 'var(--mf-text-muted)' }}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                      {config.hero.trustBadges[0]}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck
                        className="h-3.5 w-3.5"
                        style={{ color: 'var(--mf-accent)' }}
                        aria-hidden="true"
                      />
                      {config.hero.trustBadges[1]}
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Layer 3: Single Unified Cinema Control Bar (Bottom Center — Zero Edge Collisions) */}
        <div
          className="absolute bottom-5 left-1/2 z-30 flex max-w-[94vw] -translate-x-1/2 items-center gap-3 rounded-full border px-3.5 py-2 shadow-2xl backdrop-blur-xl sm:gap-4 sm:px-5"
          style={{
            borderColor: 'var(--mf-border)',
            backgroundColor: 'color-mix(in srgb, var(--mf-surface-elevated) 82%, transparent)',
          }}
        >
          {/* Chapter Dots + Active Label */}
          <div
            role="tablist"
            aria-label="Atos da apresentação 3D"
            className="flex items-center gap-1.5"
          >
            {scene3D.chapters.map((ch, idx) => {
              const current = activeChapter === idx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={current}
                  aria-label={ch.tag}
                  title={ch.tag}
                  onClick={() => jumpToChapter(idx)}
                  className="flex h-6 cursor-pointer items-center justify-center rounded-full px-1.5 transition-all"
                  style={{
                    backgroundColor: current ? 'var(--mf-accent-soft)' : 'transparent',
                  }}
                >
                  <span
                    className="h-2 rounded-full transition-all duration-300"
                    style={{
                      width: current ? '18px' : '7px',
                      backgroundColor: current ? 'var(--mf-accent)' : 'rgba(255,255,255,0.32)',
                    }}
                  />
                </button>
              );
            })}
            <span className="font-mono-code hidden pl-1 text-[10px] font-semibold uppercase tracking-widest opacity-80 md:inline">
              {chapter.tag}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="h-4 w-px shrink-0"
            style={{ backgroundColor: 'var(--mf-border)' }}
          />

          {/* Live Titanium Color Finish Swatches */}
          <div
            role="group"
            aria-label="Escolher acabamento em titânio"
            className="flex items-center gap-2"
          >
            {scene3D.finishes.map((finish) => {
              const selected = finish.id === activeFinish.id;
              return (
                <button
                  key={finish.id}
                  type="button"
                  onClick={() => onSelectFinish(finish)}
                  aria-label={finish.name}
                  aria-pressed={selected}
                  title={finish.name}
                  className="relative flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110"
                >
                  {selected && (
                    <motion.span
                      layoutId="cinema-finish-ring"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="absolute -inset-1 rounded-full border-2"
                      style={{ borderColor: 'var(--mf-accent)' }}
                    />
                  )}
                  <span
                    className="h-4 w-4 rounded-full border border-white/30"
                    style={{ backgroundColor: finish.swatch }}
                  />
                </button>
              );
            })}
          </div>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px shrink-0 sm:block"
            style={{ backgroundColor: 'var(--mf-border)' }}
          />

          {/* Instant Exploded View Toggle */}
          <button
            type="button"
            onClick={() =>
              setViewOverride((prev) => (prev === 'exploded' ? 'scroll' : 'exploded'))
            }
            aria-pressed={isExplodedActive}
            className="font-mono-code hidden cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors sm:inline-flex"
            style={{
              borderColor: isExplodedActive ? 'var(--mf-accent)' : 'var(--mf-border)',
              backgroundColor: isExplodedActive ? 'var(--mf-accent-soft)' : 'transparent',
              color: isExplodedActive ? 'var(--mf-accent)' : 'var(--mf-text-muted)',
            }}
          >
            <Layers className="h-3 w-3" aria-hidden="true" />
            Exploded
          </button>
        </div>
      </div>
    </section>
  );
}
