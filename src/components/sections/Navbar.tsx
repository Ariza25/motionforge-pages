import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MagneticButton } from '@/components/motion/MotionPrimitives';
import { smoothScrollTo } from '@/hooks/useSmoothScroll';
import type { SiteConfig } from '@/types/siteConfig';

interface NavbarProps {
  config: SiteConfig;
  onOpenModal: () => void;
}

export function Navbar({ config, onOpenModal }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className="mf-header"
      data-scrolled={scrolled ? 'true' : 'false'}
      style={{
        backgroundColor: scrolled
          ? 'color-mix(in srgb, var(--mf-bg) 88%, transparent)'
          : 'color-mix(in srgb, var(--mf-bg) 68%, transparent)',
        backdropFilter: 'blur(16px)',
        borderBottom: scrolled
          ? '1px solid var(--mf-border)'
          : '1px solid rgba(255, 255, 255, 0.05)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 sm:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            smoothScrollTo(0);
          }}
          className="group inline-flex items-center gap-2.5"
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-xl font-display text-sm font-extrabold tracking-tight transition-transform duration-300 group-hover:rotate-6"
            style={{
              backgroundColor: 'var(--mf-accent)',
              color: 'var(--mf-accent-text)',
            }}
          >
            {config.brand.mark}
          </span>
          <div className="leading-none">
            <span className="font-display block text-base font-bold tracking-tight">
              {config.brand.name}
            </span>
            <span
              className="font-mono-code block text-[10px] uppercase tracking-widest"
              style={{ color: 'var(--mf-text-muted)' }}
            >
              {config.niche}
            </span>
          </div>
        </a>

        <nav aria-label="Navegação principal" className="hidden items-center gap-7 md:flex">
          {config.navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                if (item.href.startsWith('#')) {
                  e.preventDefault();
                  smoothScrollTo(item.href);
                }
              }}
              className="text-sm font-medium transition-opacity hover:opacity-100 opacity-75"
              style={{ color: 'var(--mf-text)' }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:block">
          <MagneticButton onClick={onOpenModal} className="px-5 py-2.5 text-sm">
            {config.hero.primaryCta.label}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </MagneticButton>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border md:hidden"
          style={{
            borderColor: 'var(--mf-border)',
            backgroundColor: 'var(--mf-surface)',
            color: 'var(--mf-text)',
          }}
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="mx-5 mt-3 rounded-2xl border p-5 shadow-2xl md:hidden"
            style={{
              borderColor: 'var(--mf-border)',
              backgroundColor: 'var(--mf-surface-elevated)',
            }}
          >
            <nav aria-label="Navegação mobile" className="flex flex-col gap-3">
              {config.navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    if (item.href.startsWith('#')) {
                      e.preventDefault();
                      smoothScrollTo(item.href);
                    }
                    setMobileOpen(false);
                  }}
                  className="rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                  style={{ color: 'var(--mf-text)' }}
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenModal();
                }}
                className="mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--mf-accent)',
                  color: 'var(--mf-accent-text)',
                }}
              >
                {config.hero.primaryCta.label}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
