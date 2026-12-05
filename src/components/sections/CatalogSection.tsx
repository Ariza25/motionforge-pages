import { useState } from 'react';
import { ArrowUpRight, Check, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import {
  MagneticButton,
  Reveal,
  SpotlightCard,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';
import type { SiteConfig } from '@/types/siteConfig';

interface CatalogSectionProps {
  config: SiteConfig;
  onSelectProduct: (selectionLabel: string) => void;
}

export function CatalogSection({ config, onSelectProduct }: CatalogSectionProps) {
  const [category, setCategory] = useState<'lacrado' | 'seminovo'>('lacrado');
  const [selectedStorage, setSelectedStorage] = useState<Record<string, string>>({});

  const { id, eyebrow, title, subtitle, categoryLabels, products } = config.catalog;
  const visibleProducts = products.filter((p) => p.category === category);

  const getStorage = (productId: string, fallback: string) =>
    selectedStorage[productId] || fallback;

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
            <h2 className="font-display mt-3 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl">
              {title}
            </h2>
            <p className="mt-4 text-base leading-relaxed" style={{ color: 'var(--mf-text-muted)' }}>
              {subtitle}
            </p>
          </Reveal>

          {/* Animated spring toggle: Lacrados vs Seminovos Certificados */}
          <div
            role="group"
            aria-label="Filtrar categoria de aparelhos"
            className="inline-flex self-start rounded-full border p-1 md:self-auto"
            style={{
              borderColor: 'var(--mf-border)',
              backgroundColor: 'var(--mf-surface)',
            }}
          >
            {(['lacrado', 'seminovo'] as const).map((tab) => {
              const active = category === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCategory(tab)}
                  aria-pressed={active}
                  className="relative cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm"
                  style={{
                    color: active ? 'var(--mf-accent-text)' : 'var(--mf-text-muted)',
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-category-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: 'var(--mf-accent)' }}
                    />
                  )}
                  <span className="relative z-10">{categoryLabels[tab]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <StaggerGroup
          key={category}
          preset={config.motionPreset}
          className="mt-12 grid gap-6 lg:grid-cols-3"
        >
          {visibleProducts.map((product) => {
            const activeCapacity = getStorage(product.id, product.storageOptions[0]);
            return (
              <StaggerItem key={product.id} preset={config.motionPreset}>
                <SpotlightCard className="flex h-full flex-col justify-between p-7 sm:p-8">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-code inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest"
                        style={{ color: 'var(--mf-text-muted)' }}
                      >
                        <Smartphone className="h-3.5 w-3.5" style={{ color: 'var(--mf-accent)' }} aria-hidden="true" />
                        {product.brand}
                      </span>
                      {product.badge && (
                        <span
                          className="font-mono-code rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
                          style={{
                            backgroundColor: product.featured
                              ? 'var(--mf-accent)'
                              : 'var(--mf-accent-soft)',
                            color: product.featured
                              ? 'var(--mf-accent-text)'
                              : 'var(--mf-accent)',
                          }}
                        >
                          {product.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display mt-3 text-2xl font-bold tracking-tight">
                      {product.name}
                    </h3>

                    {/* Available Swatches */}
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        {product.swatchColors.map((hex) => (
                          <span
                            key={hex}
                            className="h-3.5 w-3.5 rounded-full border border-white/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <span className="text-xs" style={{ color: 'var(--mf-text-muted)' }}>
                        {product.finishHint}
                      </span>
                    </div>

                    {/* Interactive Storage Capacity Selector */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {product.storageOptions.map((cap) => {
                        const isCapActive = cap === activeCapacity;
                        return (
                          <button
                            key={cap}
                            type="button"
                            onClick={() =>
                              setSelectedStorage((prev) => ({ ...prev, [product.id]: cap }))
                            }
                            aria-pressed={isCapActive}
                            className="font-mono-code cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                            style={{
                              borderColor: isCapActive ? 'var(--mf-accent)' : 'var(--mf-border)',
                              backgroundColor: isCapActive
                                ? 'var(--mf-accent-soft)'
                                : 'var(--mf-bg)',
                              color: isCapActive ? 'var(--mf-accent)' : 'var(--mf-text-muted)',
                            }}
                          >
                            {cap}
                          </button>
                        );
                      })}
                    </div>

                    {/* Price Block */}
                    <div className="mt-6">
                      <p className="font-mono-code text-[11px] uppercase tracking-wider opacity-65">
                        À vista no Pix
                      </p>
                      <p className="font-display mt-0.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                        {product.pricePix}
                      </p>
                      <p className="mt-1 text-xs font-medium" style={{ color: 'var(--mf-accent)' }}>
                        {product.priceInstallment}
                      </p>
                    </div>

                    <ul
                      className="mt-6 space-y-2.5 border-t pt-5"
                      style={{ borderColor: 'var(--mf-border)' }}
                    >
                      {product.highlights.map((feat) => (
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
                      onClick={() => onSelectProduct(`${product.name} · ${activeCapacity}`)}
                      variant={product.featured ? 'primary' : 'secondary'}
                      className="w-full px-6 py-3.5 text-sm"
                    >
                      Simular troca / Comprar
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </MagneticButton>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
