import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { MOTION_PROFILES, VIEWPORT_CONFIG } from '@/lib/motionProfiles';
import type { MotionPreset } from '@/types/siteConfig';

/**
 * ScrollProgressBar
 * Uses native CSS Scroll-Driven Animations (`animation-timeline: scroll()`)
 * when supported, and falls back to a passive scroll listener otherwise.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;

    const prefersMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    const supportsNative =
      typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'scroll()');

    if (!prefersMotion || supportsNative) return;

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      el.style.transform = `scaleX(${ratio})`;
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return <div ref={barRef} className="mf-scroll-progress" aria-hidden="true" />;
}

/**
 * SplitTextReveal
 * Word-by-word masked kinetic typography reveal (100% MIT custom implementation).
 */
interface SplitTextRevealProps {
  text: string;
  highlightWord?: string;
  preset: MotionPreset;
  className?: string;
  italicHighlight?: boolean;
}

export function SplitTextReveal({
  text,
  highlightWord,
  preset,
  className = '',
  italicHighlight = false,
}: SplitTextRevealProps) {
  const profile = MOTION_PROFILES[preset];
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');
  const normalizedHighlight = highlightWord?.toLowerCase().replace(/[.,!?;:]/g, '');

  return (
    <span className={`inline-block ${className}`}>
      {words.map((word, index) => {
        const cleanWord = word.toLowerCase().replace(/[.,!?;:]/g, '');
        const isHighlighted = Boolean(normalizedHighlight && cleanWord === normalizedHighlight);

        return (
          <span
            key={`${word}-${index}`}
            className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em] mr-[0.26em] last:mr-0"
          >
            <motion.span
              className={`inline-block ${isHighlighted ? 'relative' : ''}`}
              style={
                isHighlighted
                  ? {
                      color: 'var(--mf-accent)',
                      fontStyle: italicHighlight ? 'italic' : 'normal',
                    }
                  : undefined
              }
              initial={prefersReduced ? { opacity: 1 } : { y: '110%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: profile.duration,
                delay: index * 0.045,
                ease: profile.ease,
              }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Reveal
 * Compositor-friendly scroll reveal supporting directional offsets.
 */
interface RevealProps {
  children: ReactNode;
  preset: MotionPreset;
  delay?: number;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
}

export function Reveal({
  children,
  preset,
  delay = 0,
  className = '',
  direction = 'up',
}: RevealProps) {
  const profile = MOTION_PROFILES[preset];
  const prefersReduced = useReducedMotion();
  const d = profile.distance;

  const offset = {
    up: { y: d, x: 0 },
    down: { y: -d, x: 0 },
    left: { x: d, y: 0 },
    right: { x: -d, y: 0 },
    none: { x: 0, y: 0 },
  }[direction];

  return (
    <motion.div
      className={className}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={VIEWPORT_CONFIG}
      transition={{
        duration: profile.duration,
        delay,
        ease: profile.ease,
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * StaggerGroup & StaggerItem
 * Orchestrated staggered entrance for Bento grids, cards, and feature rows.
 */
interface StaggerGroupProps {
  children: ReactNode;
  preset: MotionPreset;
  className?: string;
}

export function StaggerGroup({ children, preset, className = '' }: StaggerGroupProps) {
  const profile = MOTION_PROFILES[preset];

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_CONFIG}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: profile.stagger,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  preset: MotionPreset;
  className?: string;
}

export function StaggerItem({ children, preset, className = '' }: StaggerItemProps) {
  const profile = MOTION_PROFILES[preset];
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={{
        hidden: prefersReduced ? { opacity: 0 } : { opacity: 0, y: profile.distance, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: profile.duration,
            ease: profile.ease,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * MagneticButton
 * Pointer-following micro-interaction CTA button with spring physics.
 */
interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
  variant?: 'primary' | 'secondary';
  ariaLabel?: string;
  type?: 'button' | 'submit';
}

export function MagneticButton({
  children,
  onClick,
  href,
  className = '',
  variant = 'primary',
  ariaLabel,
  type = 'button',
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 18 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18 });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    rawX.set(relX * 0.16);
    rawY.set(relY * 0.16);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const baseStyles =
    'group relative inline-flex items-center justify-center gap-2.5 rounded-full font-semibold tracking-tight transition-shadow duration-300 cursor-pointer overflow-hidden select-none';

  const variantStyle =
    variant === 'primary'
      ? {
          backgroundColor: 'var(--mf-accent)',
          color: 'var(--mf-accent-text)',
          boxShadow: '0 10px 30px -10px var(--mf-glow-1)',
        }
      : {
          backgroundColor: 'var(--mf-surface)',
          color: 'var(--mf-text)',
          border: '1px solid var(--mf-border)',
        };

  const innerContent = (
    <>
      {variant === 'primary' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  return (
    <motion.div
      ref={ref}
      style={prefersReduced ? undefined : { x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      className="inline-block"
    >
      {href ? (
        <a
          href={href}
          aria-label={ariaLabel}
          style={variantStyle}
          className={`${baseStyles} ${className}`}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          aria-label={ariaLabel}
          style={variantStyle}
          className={`${baseStyles} ${className}`}
        >
          {innerContent}
        </button>
      )}
    </motion.div>
  );
}

/**
 * SpotlightCard
 * High-performance cursor-tracking glow card using CSS variables (0 React re-renders).
 */
interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

export function SpotlightCard({ children, className = '' }: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={`mf-spotlight-card ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * AnimatedCounter
 * Smooth scroll-triggered numeric animation with tabular figures.
 */
interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
}

export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  durationMs = 1100,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const isFloat = !Number.isInteger(value);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = value * eased;
      setDisplay(isFloat ? Number(current.toFixed(1)) : Math.round(current));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, durationMs, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/**
 * AmbientBackdrop
 * GPU-composited radial atmosphere + subtle geometric dot grid.
 */
export function AmbientBackdrop() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="mf-grain absolute inset-0 opacity-45" />
      <motion.div
        className="absolute -top-40 left-1/2 h-[34rem] w-[46rem] -translate-x-1/2 rounded-full blur-[130px]"
        style={{ background: 'var(--mf-glow-1)' }}
        animate={
          prefersReduced
            ? undefined
            : {
                scale: [1, 1.08, 1],
                opacity: [0.55, 0.85, 0.55],
              }
        }
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[-12rem] right-[-8rem] h-[28rem] w-[32rem] rounded-full blur-[140px]"
        style={{ background: 'var(--mf-glow-2)' }}
        animate={
          prefersReduced
            ? undefined
            : {
                scale: [1, 1.12, 1],
                opacity: [0.4, 0.7, 0.4],
              }
        }
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}
