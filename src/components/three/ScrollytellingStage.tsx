import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
} from 'react';
import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import {
  MagneticButton,
  SplitTextReveal,
} from '@/components/motion/MotionPrimitives';
import { smoothScrollTo } from '@/hooks/useSmoothScroll';
import type { ScrollytellingChapter, SiteConfig } from '@/types/siteConfig';

const LazyImmersiveCanvas = lazy(() =>
  import('@/components/three/ImmersiveCanvas').then((m) => ({
    default: m.ImmersiveCanvas,
  }))
);

interface ScrollytellingStageProps {
  config: SiteConfig;
  onOpenModal: () => void;
}

const CHAPTER_WINDOWS: [number, number, number, number][] = [
  [0, 0, 0.17, 0.24],
  [0.22, 0.3, 0.44, 0.51],
  [0.49, 0.57, 0.72, 0.79],
  [0.77, 0.85, 0.96, 1.0],
];

const CHAPTER_JUMP_RATIOS = [0.02, 0.36, 0.64, 0.9];

interface ChapterLayerProps {
  chapter: ScrollytellingChapter;
  index: number;
  scrollYProgress: MotionValue<number>;
  isActive: boolean;
  isSerif: boolean;
  motionPreset: SiteConfig['motionPreset'];
  primaryCtaLabel: string;
  scrollHint: string;
  onOpenModal: () => void;
  onJumpToChapter: (idx: number) => void;
}

function ChapterOverlay({
  chapter,
  index,
  scrollYProgress,
  isActive,
  isSerif,
  motionPreset,
  primaryCtaLabel,
  scrollHint,
  onOpenModal,
  onJumpToChapter,
}: ChapterLayerProps) {
  const [inStart, inEnd, outStart, outEnd] = CHAPTER_WINDOWS[index];
  const isFirst = index === 0;
  const isLast = index === 3;

  const opacity = useTransform(
    scrollYProgress,
    isFirst
      ? [0, outStart, outEnd]
      : isLast
        ? [inStart, inEnd, 1]
        : [inStart, inEnd, outStart, outEnd],
    isFirst ? [1, 1, 0] : isLast ? [0, 1, 1] : [0, 1, 1, 0]
  );

  const y = useTransform(
    scrollYProgress,
    isFirst
      ? [0, outStart, outEnd]
      : isLast
        ? [inStart, inEnd, 1]
        : [inStart, inEnd, outStart, outEnd],
    isFirst ? [0, 0, -48] : isLast ? [48, 0, 0] : [48, 0, 0, -48]
  );

  const scale = useTransform(
    scrollYProgress,
    isFirst
      ? [0, outStart, outEnd]
      : isLast
        ? [inStart, inEnd, 1]
        : [inStart, inEnd, outStart, outEnd],
    isFirst ? [1, 1, 0.94] : isLast ? [0.95, 1, 1] : [0.96, 1, 1, 0.96]
  );

  const alignClasses =
    chapter.align === 'center'
      ? 'mx-auto max-w-4xl items-center text-center'
      : chapter.align === 'right'
        ? 'ml-auto max-w-xl items-start text-left'
        : 'mr-auto max-w-xl items-start text-left';

  const cardBackdrop =
    chapter.align !== 'center'
      ? 'rounded-3xl border p-6 sm:p-8 backdrop-blur-xl shadow-2xl'
      : '';

  return (
    <motion.div
      style={{ opacity, y, scale }}
      className={`absolute inset-0 flex items-center px-5 sm:px-10 ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div className="mx-auto w-full max-w-6xl">
        <div
          className={`flex flex-col ${alignClasses} ${cardBackdrop}`}
          style={
            chapter.align !== 'center'
              ? {
                  borderColor: 'var(--mf-border)',
                  backgroundColor:
                    'color-mix(in srgb, var(--mf-surface) 74%, transparent)',
                }
              : undefined
          }
        >
          <span
            className="font-mono-code inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] backdrop-blur-md"
            style={{
              borderColor: 'color-mix(in srgb, var(--mf-accent) 42%, var(--mf-border))',
              backgroundColor: 'color-mix(in srgb, var(--mf-surface) 78%, transparent)',
              color: 'var(--mf-accent)',
            }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {chapter.eyebrow}
          </span>

          {isFirst ? (
            <h1
              className={`font-display mt-6 tracking-tight ${
                isSerif
                  ? 'text-5xl font-semibold leading-[0.98] sm:text-7xl lg:text-[5.4rem]'
                  : 'text-4xl font-extrabold leading-[1.0] sm:text-6xl lg:text-[4.85rem]'
              }`}
            >
              <SplitTextReveal
                text={chapter.title}
                highlightWord={chapter.highlightWord}
                preset={motionPreset}
                italicHighlight={isSerif}
              />
            </h1>
          ) : (
            <h2
              className={`font-display mt-5 tracking-tight ${
                isSerif
                  ? 'text-4xl font-semibold leading-[1.02] sm:text-5xl lg:text-6xl'
                  : 'text-3xl font-extrabold leading-[1.04] sm:text-5xl'
              }`}
            >
              {chapter.title}
            </h2>
          )}

          <p
            className={`mt-5 leading-relaxed ${
              chapter.align === 'center'
                ? 'max-w-2xl text-base sm:text-lg'
                : 'text-sm sm:text-base'
            }`}
            style={{ color: 'var(--mf-text-muted)' }}
          >
            {chapter.description}
          </p>

          {/* Optional Telemetry Metric + Spec Pills for Acts II & III */}
          {(chapter.statValue || (chapter.specs && chapter.specs.length > 0)) && (
            <div className="mt-6 w-full space-y-4">
              {chapter.statValue && (
                <div
                  className="inline-flex items-baseline gap-3 rounded-2xl border px-4 py-3"
                  style={{
                    borderColor: 'var(--mf-border)',
                    backgroundColor: 'color-mix(in srgb, var(--mf-bg) 72%, transparent)',
                  }}
                >
                  <span
                    className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
                    style={{ color: 'var(--mf-accent)' }}
                  >
                    {chapter.statValue}
                  </span>
                  {chapter.statLabel && (
                    <span className="font-mono-code text-xs uppercase tracking-wider opacity-75">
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
                      className="font-mono-code rounded-full border px-3 py-1 text-[11px] font-medium"
                      style={{
                        borderColor: 'var(--mf-border)',
                        backgroundColor:
                          'color-mix(in srgb, var(--mf-bg) 68%, transparent)',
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

          {/* Action Buttons on Act I & Act IV */}
          {(isFirst || isLast || chapter.ctaLabel) && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <MagneticButton onClick={onOpenModal} className="px-7 py-4 text-sm sm:text-base">
                {chapter.ctaLabel || primaryCtaLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>

              {isFirst && (
                <MagneticButton
                  onClick={() => onJumpToChapter(1)}
                  variant="secondary"
                  className="px-6 py-4 text-sm sm:text-base"
                >
                  {scrollHint}
                  <ArrowDown className="h-4 w-4 opacity-80" aria-hidden="true" />
                </MagneticButton>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function ScrollytellingStage({ config, onOpenModal }: ScrollytellingStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const prefersReduced = useReducedMotion();
  const [activeChapter, setActiveChapter] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const railScaleY = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    progressRef.current = latest;
    const nextIdx =
      latest < 0.23 ? 0 : latest < 0.5 ? 1 : latest < 0.78 ? 2 : 3;
    setActiveChapter((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  useEffect(() => {
    progressRef.current = 0;
    setActiveChapter(0);
  }, [config.slug]);

  const scene3D = config.immersive3D;
  if (!scene3D?.enabled) return null;

  const isSerif = config.typography === 'editorial-serif';

  const jumpToChapter = (chapterIndex: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const containerTop = rect.top + window.scrollY;
    const scrollable = Math.max(0, container.offsetHeight - window.innerHeight);
    const targetY = containerTop + scrollable * CHAPTER_JUMP_RATIOS[chapterIndex];
    smoothScrollTo(targetY);
  };

  // Accessible stacked layout for users with prefers-reduced-motion: reduce
  if (prefersReduced) {
    return (
      <section id="top" className="relative pt-28 pb-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="relative h-[46vh] w-full overflow-hidden rounded-3xl border" style={{ borderColor: 'var(--mf-border)' }}>
            <Suspense fallback={null}>
              <LazyImmersiveCanvas config={config} progressRef={progressRef} />
            </Suspense>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {scene3D.chapters.map((chapter, idx) => (
              <article
                key={chapter.id}
                className="rounded-3xl border p-7"
                style={{
                  borderColor: 'var(--mf-border)',
                  backgroundColor: 'var(--mf-surface)',
                }}
              >
                <p className="font-mono-code text-xs uppercase tracking-widest" style={{ color: 'var(--mf-accent)' }}>
                  {chapter.tag}
                </p>
                {idx === 0 ? (
                  <h1 className="font-display mt-3 text-3xl font-bold">{chapter.title}</h1>
                ) : (
                  <h2 className="font-display mt-3 text-2xl font-bold">{chapter.title}</h2>
                )}
                <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--mf-text-muted)' }}>
                  {chapter.description}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex justify-center">
            <MagneticButton onClick={onOpenModal} className="px-7 py-4 text-sm">
              {config.hero.primaryCta.label}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="top"
      ref={containerRef}
      aria-label="Experiência interativa Scrollytelling 3D"
      className="relative h-[440vh] w-full"
    >
      {/* Sticky Full-Viewport 3D Cinema Stage */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Live Interactive WebGL 3D Canvas */}
        <div className="absolute inset-0 z-0">
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center">
                <div
                  className="h-56 w-56 animate-pulse rounded-full blur-3xl opacity-50"
                  style={{ background: 'var(--mf-glow-1)' }}
                />
              </div>
            }
          >
            <LazyImmersiveCanvas config={config} progressRef={progressRef} />
          </Suspense>
        </div>

        {/* Cinematic Radial Contrast Vignette (protects WCAG text contrast over 3D) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              config.theme.mode === 'dark'
                ? 'radial-gradient(circle at 50% 45%, rgba(9,9,11,0.18) 0%, rgba(9,9,11,0.74) 80%)'
                : 'radial-gradient(circle at 50% 45%, rgba(248,245,240,0.12) 0%, rgba(248,245,240,0.72) 82%)',
          }}
        />

        {/* Synchronized 4-Act Story Overlays */}
        <div className="relative z-10 h-full w-full">
          {scene3D.chapters.map((chapter, index) => (
            <ChapterOverlay
              key={`${config.slug}-${chapter.id}`}
              chapter={chapter}
              index={index}
              scrollYProgress={scrollYProgress}
              isActive={activeChapter === index}
              isSerif={isSerif}
              motionPreset={config.motionPreset}
              primaryCtaLabel={config.hero.primaryCta.label}
              scrollHint={scene3D.scrollHint}
              onOpenModal={onOpenModal}
              onJumpToChapter={jumpToChapter}
            />
          ))}
        </div>

        {/* Awwwards Telemetry HUD (Bottom-Left) */}
        <div className="pointer-events-none absolute bottom-20 left-5 z-20 hidden items-center gap-3 sm:left-8 md:flex">
          <span
            className="font-mono-code rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-widest backdrop-blur-md"
            style={{
              borderColor: 'var(--mf-border)',
              backgroundColor: 'color-mix(in srgb, var(--mf-surface) 70%, transparent)',
              color: 'var(--mf-text)',
            }}
          >
            ATO 0{activeChapter + 1} / 04
          </span>
          <span
            className="font-mono-code text-[11px] uppercase tracking-widest opacity-70"
            style={{ color: 'var(--mf-text)' }}
          >
            {scene3D.chapters[activeChapter]?.tag}
          </span>
        </div>

        {/* Scroll Cue Pill on Act I */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: activeChapter === 0 ? 1 : 0, y: activeChapter === 0 ? 0 : 12 }}
          transition={{ duration: 0.3 }}
          className="pointer-events-none absolute bottom-20 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1.5 sm:flex"
        >
          <span className="font-mono-code text-[10px] uppercase tracking-[0.25em] opacity-65">
            Scroll 3D
          </span>
          <span
            className="flex h-7 w-4 items-start justify-center rounded-full border p-1"
            style={{ borderColor: 'var(--mf-border)' }}
          >
            <motion.span
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--mf-accent)' }}
            />
          </span>
        </motion.div>

        {/* Right-Edge Interactive Chapter Navigation Rail */}
        <nav
          aria-label="Capítulos da cena 3D"
          className="absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex"
        >
          <div className="relative flex flex-col items-end gap-3.5 pr-4">
            {/* Vertical Progress Track */}
            <div
              aria-hidden="true"
              className="absolute right-0 top-1 bottom-1 w-[2px] overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--mf-border)' }}
            >
              <motion.div
                style={{
                  scaleY: railScaleY,
                  transformOrigin: 'top',
                  backgroundColor: 'var(--mf-accent)',
                }}
                className="h-full w-full"
              />
            </div>

            {scene3D.chapters.map((ch, idx) => {
              const current = activeChapter === idx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  aria-current={current ? 'step' : undefined}
                  className="group flex cursor-pointer items-center gap-2.5 text-right transition-opacity"
                  style={{ opacity: current ? 1 : 0.45 }}
                >
                  <span className="font-mono-code text-[10px] font-semibold uppercase tracking-widest transition-transform group-hover:-translate-x-0.5">
                    {ch.tag}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full transition-transform"
                    style={{
                      backgroundColor: current ? 'var(--mf-accent)' : 'var(--mf-text)',
                      transform: current ? 'scale(1.35)' : 'scale(1)',
                    }}
                  />
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </section>
  );
}
