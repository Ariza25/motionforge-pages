import { Layers, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import type { SiteConfig } from '@/types/siteConfig';

interface StudioDockProps {
  presets: SiteConfig[];
  activeSlug: string;
  onSelect: (slug: string) => void;
}

export function StudioDock({ presets, activeSlug, onSelect }: StudioDockProps) {
  return (
    <aside
      aria-label="Seletor de padrões de página"
      className="fixed bottom-4 left-1/2 z-40 w-[min(94vw,42rem)] -translate-x-1/2"
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3 py-2 shadow-2xl backdrop-blur-xl sm:flex-nowrap sm:rounded-full sm:px-3.5"
        style={{
          borderColor: 'var(--mf-border)',
          backgroundColor: 'color-mix(in srgb, var(--mf-surface-elevated) 86%, transparent)',
        }}
      >
        <div className="flex items-center gap-2 pl-1.5">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'var(--mf-accent-soft)',
              color: 'var(--mf-accent)',
            }}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="font-mono-code text-[10px] font-semibold uppercase tracking-widest opacity-70">
              Engine Studio
            </p>
            <p className="text-xs font-semibold">Trocar Padrão</p>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-end gap-1 overflow-x-auto">
          {presets.map((preset) => {
            const isActive = preset.slug === activeSlug;
            return (
              <button
                key={preset.slug}
                type="button"
                onClick={() => onSelect(preset.slug)}
                aria-pressed={isActive}
                className="relative shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  color: isActive ? 'var(--mf-accent-text)' : 'var(--mf-text)',
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="studio-dock-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: 'var(--mf-accent)' }}
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {isActive && <Sparkles className="h-3 w-3" aria-hidden="true" />}
                  {preset.presetLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
