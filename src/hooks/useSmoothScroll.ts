import { useEffect } from 'react';
import Lenis from 'lenis';

let activeLenis: Lenis | null = null;

/**
 * Smoothly scrolls to a pixel offset or CSS selector using Lenis if active,
 * falling back cleanly to native scrollTo for reduced-motion users.
 */
export function smoothScrollTo(target: number | string) {
  if (activeLenis) {
    activeLenis.scrollTo(target, {
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'auto' });
    return;
  }

  const el = document.querySelector(target);
  el?.scrollIntoView({ behavior: 'auto' });
}

/**
 * Enables silky inertial scrolling (Awwwards / Apple-style) via Lenis,
 * automatically respecting `prefers-reduced-motion` and native `<dialog>` overlays.
 */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
      prevent: (node) => Boolean(node.closest('dialog')),
    });

    activeLenis = lenis;
    let rafId = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, [enabled]);
}
