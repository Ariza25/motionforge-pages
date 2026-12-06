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
  Camera,
  Layers,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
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

const CHAPTER_JUMP_RATIOS = [0.02, 0.34, 0.64, 0.92];

const EXPLODED_CALLOUTS = [
  { label: 'Ceramic Shield + OLED 120Hz', side: 'left', top: '18%' },
  { label: 'Chip 3nm Pro + MagSafe Cobre', side: 'right', top: '46%' },
  { label: '3 Lentes Safira 48MP + LiDAR', side: 'left', top: '74%' },
] as const;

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

  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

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
  const isExplodedVisible =
    viewOverride === 'exploded' || (viewOverride === 'scroll' && activeChapter === 2);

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

  const handleManualView = (mode: Exclude<ViewOverrideMode, 'scroll'>) => {
    setViewOverride((current) => (current === mode ? 'scroll' : mode));
  };

  return (
    <section
      id="top"
      ref={containerRef}
      aria-label="Apresentação 3D interativa do smartphone"
      className={prefersReduced ? 'relative pb-16 pt-24' : 'relative h-[380vh] w-full'}
    >
      {/* Dedicated Zero-Overlap Split-Stage Viewport */}
      <div
        className={
          prefersReduced
            ? 'mx-auto max-w-6xl px-5 sm:px-8'
            : 'sticky top-0 flex min-h-[100dvh] w-full items-center overflow-hidden pt-20 pb-6'
        }
      >
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN (6 cols): Strictly Single-Act Editorial Story — ZERO overlap */}
          <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-6">
            {/* Inline Chapter Step Tabs (never collides with page edge or copy) */}
            <div className="mb-5">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Atos da apresentação">
                {scene3D.chapters.map((ch, idx) => {
                  const isCurrent = activeChapter === idx;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => jumpToChapter(idx)}
                      className="font-mono-code cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-all"
                      style={{
                        borderColor: isCurrent
                          ? 'var(--mf-accent)'
                          : 'var(--mf-border)',
                        backgroundColor: isCurrent
                          ? 'var(--mf-accent-soft)'
                          : 'var(--mf-surface)',
                        color: isCurrent ? 'var(--mf-accent)' : 'var(--mf-text-muted)',
                      }}
                    >
                      {ch.tag}
                    </button>
                  );
                })}
              </div>

              {/* Clean Horizontal Scrollytelling Progress Line */}
              {!prefersReduced && (
                <div
                  aria-hidden="true"
                  className="mt-3 h-[2px] w-full max-w-md overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--mf-border)' }}
                >
                  <motion.div
                    style={{
                      scaleX: progressScaleX,
                      transformOrigin: 'left',
                      backgroundColor: 'var(--mf-accent)',
                    }}
                    className="h-full w-full"
                  />
                </div>
              )}
            </div>

            {/* Single Active Story Chapter — AnimatePresence mode="wait" guarantees 0% overlap */}
            <div className="min-h-[300px] sm:min-h-[340px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={chapter.id}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -16 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span
                    className="font-mono-code inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]"
                    style={{
                      borderColor: 'color-mix(in srgb, var(--mf-accent) 42%, var(--mf-border))',
                      backgroundColor: 'var(--mf-accent-soft)',
                      color: 'var(--mf-accent)',
                    }}
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {chapter.eyebrow}
                  </span>

                  {activeChapter === 0 ? (
                    <h1 className="font-display mt-4 text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.35rem]">
                      {chapter.title}
                    </h1>
                  ) : (
                    <h2 className="font-display mt-4 text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-4xl lg:text-[3rem]">
                      {chapter.title}
                    </h2>
                  )}

                  <p
                    className="mt-4 max-w-xl text-sm leading-relaxed sm:text-base"
                    style={{ color: 'var(--mf-text-muted)' }}
                  >
                    {chapter.description}
                  </p>

                  {/* Metric + Spec Chips */}
                  {(chapter.statValue || (chapter.specs && chapter.specs.length > 0)) && (
                    <div className="mt-5 space-y-3.5">
                      {chapter.statValue && (
                        <div
                          className="inline-flex items-baseline gap-3 rounded-2xl border px-4 py-2.5"
                          style={{
                            borderColor: 'var(--mf-border)',
                            backgroundColor: 'var(--mf-surface)',
                          }}
                        >
                          <span
                            className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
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
                              className="font-mono-code rounded-full border px-3 py-1 text-[11px] font-medium"
                              style={{
                                borderColor: 'var(--mf-border)',
                                backgroundColor: 'var(--mf-surface)',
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

                  {/* Clean Action Row */}
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <MagneticButton
                      onClick={() => onOpenModal(`iPhone 16 Pro Max (${activeFinish.name})`)}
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
                        Próximo ângulo 3D
                        <ArrowDown className="h-4 w-4 opacity-75" aria-hidden="true" />
                      </MagneticButton>
                    ) : (
                      <MagneticButton
                        onClick={() => smoothScrollTo('#simulador-troca')}
                        variant="secondary"
                        className="px-5 py-3.5 text-sm"
                      >
                        Calcular Trade-In
                        <ArrowDown className="h-4 w-4 opacity-75" aria-hidden="true" />
                      </MagneticButton>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Subtle Trust Micro-Bar */}
            <div
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-4 text-xs"
              style={{
                borderColor: 'var(--mf-border)',
                color: 'var(--mf-text-muted)',
              }}
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                Estoque pronta entrega hoje
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" style={{ color: 'var(--mf-accent)' }} aria-hidden="true" />
                Pagamento na conferência · NF-e
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN (6 cols): Dedicated 3D Showroom Pedestal + Interactive Controls */}
          <div className="order-1 lg:order-2 lg:col-span-6">
            <div
              className="relative flex flex-col overflow-hidden rounded-[2rem] border shadow-2xl"
              style={{
                borderColor: 'var(--mf-border)',
                background:
                  'radial-gradient(circle at 50% 40%, color-mix(in srgb, var(--mf-accent) 16%, transparent) 0%, var(--mf-surface) 58%, var(--mf-bg) 100%)',
              }}
            >
              {/* Top Stage Bar: Quick Camera View Controls */}
              <div
                className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5"
                style={{ borderColor: 'var(--mf-border)' }}
              >
                <span className="font-mono-code inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest opacity-80">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: 'var(--mf-accent)' }}
                  />
                  Showroom 3D · {activeFinish.name}
                </span>

                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'front', label: 'Tela', icon: Smartphone },
                      { id: 'cameras', label: 'Câmeras', icon: Camera },
                      { id: 'exploded', label: 'Exploded', icon: Layers },
                    ] as const
                  ).map(({ id, label, icon: ViewIcon }) => {
                    const active =
                      viewOverride === id ||
                      (viewOverride === 'scroll' &&
                        ((id === 'front' && activeChapter === 0) ||
                          (id === 'cameras' && (activeChapter === 1 || activeChapter === 3)) ||
                          (id === 'exploded' && activeChapter === 2)));

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleManualView(id)}
                        aria-pressed={active}
                        className="font-mono-code inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors"
                        style={{
                          borderColor: active ? 'var(--mf-accent)' : 'var(--mf-border)',
                          backgroundColor: active
                            ? 'var(--mf-accent-soft)'
                            : 'color-mix(in srgb, var(--mf-bg) 60%, transparent)',
                          color: active ? 'var(--mf-accent)' : 'var(--mf-text-muted)',
                        }}
                      >
                        <ViewIcon className="h-3 w-3" aria-hidden="true" />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dedicated 3D Canvas Viewport (Zero text collision!) */}
              <div className="relative h-[320px] w-full sm:h-[410px] lg:h-[500px]">
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center">
                      <div
                        className="h-44 w-44 animate-pulse rounded-full blur-3xl opacity-50"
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

                {/* Crisp Floating Hardware Callouts ONLY when Exploded View is active */}
                <AnimatePresence>
                  {isExplodedVisible && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 hidden sm:block"
                    >
                      {EXPLODED_CALLOUTS.map((callout) => (
                        <div
                          key={callout.label}
                          style={{ top: callout.top }}
                          className={`absolute ${
                            callout.side === 'left' ? 'left-4' : 'right-4'
                          }`}
                        >
                          <span
                            className="font-mono-code inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md"
                            style={{
                              borderColor:
                                'color-mix(in srgb, var(--mf-accent) 45%, var(--mf-border))',
                              backgroundColor:
                                'color-mix(in srgb, var(--mf-bg) 82%, transparent)',
                              color: 'var(--mf-text)',
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: 'var(--mf-accent)' }}
                            />
                            {callout.label}
                          </span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Stage Dock: Live Titanium Color Finish Picker */}
              <div
                className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3.5 sm:px-5"
                style={{
                  borderColor: 'var(--mf-border)',
                  backgroundColor:
                    'color-mix(in srgb, var(--mf-surface-elevated) 85%, transparent)',
                }}
              >
                <div className="leading-tight">
                  <p className="font-mono-code text-[10px] uppercase tracking-widest opacity-60">
                    Acabamento em Titânio
                  </p>
                  <p className="text-xs font-bold">{activeFinish.name}</p>
                </div>

                <div
                  role="group"
                  aria-label="Escolher cor do smartphone em 3D"
                  className="flex items-center gap-2.5"
                >
                  {scene3D.finishes.map((finish) => {
                    const selected = finish.id === activeFinish.id;
                    return (
                      <button
                        key={finish.id}
                        type="button"
                        onClick={() => onSelectFinish(finish)}
                        aria-label={`Cor ${finish.name}`}
                        aria-pressed={selected}
                        title={finish.name}
                        className="relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110"
                      >
                        {selected && (
                          <motion.span
                            layoutId="finish-ring"
                            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                            className="absolute -inset-1 rounded-full border-2"
                            style={{ borderColor: 'var(--mf-accent)' }}
                          />
                        )}
                        <span
                          className="h-5 w-5 rounded-full border border-white/30 shadow-inner"
                          style={{ backgroundColor: finish.swatch }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
