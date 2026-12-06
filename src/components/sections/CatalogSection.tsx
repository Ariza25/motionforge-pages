import { useState } from 'react';
import { ArrowUpRight, Check, Clock, Smartphone } from 'lucide-react';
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

const STORAGE_DELTAS: Record<string, number> = {
  '128GB': 0,
  '256GB': 0,
  '512GB': 900,
  '1TB': 1950,
  '38mm': 0,
  '40mm': 600,
  '42mm': 1200,
};

function parseBRL(priceStr: string): number {
  const digits = priceStr.replace(/\D/g, '');
  return Number(digits) || 0;
}

function formatBRL(val: number): string {
  return val.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

function MiniPhonePreview({ colorHex, brand }: { colorHex: string; brand: string }) {
  const isSamsung = brand.toLowerCase().includes('samsung');

  return (
    <div
      aria-hidden="true"
      className="relative mb-6 flex h-36 items-center justify-center overflow-hidden rounded-2xl border"
      style={{
        borderColor: 'var(--mf-border)',
        background: `radial-gradient(circle at 50% 35%, ${colorHex}40 0%, var(--mf-bg) 78%)`,
      }}
    >
      <div
        className="relative h-28 w-16 rounded-[14px] border-2 shadow-2xl transition-colors duration-300"
        style={{
          borderColor: colorHex,
          background: `linear-gradient(145deg, ${colorHex}88, #121318 72%)`,
        }}
      >
        {isSamsung ? (
          <div className="absolute left-2 top-2.5 flex flex-col gap-1.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-3 w-3 rounded-full border bg-[#0A0F1E]"
                style={{ borderColor: colorHex }}
              />
            ))}
          </div>
        ) : (
          <div
            className="absolute left-1.5 top-1.5 grid h-8 w-8 grid-cols-2 place-items-center rounded-lg border p-1"
            style={{
              borderColor: 'rgba(255,255,255,0.16)',
              backgroundColor: 'rgba(0,0,0,0.38)',
            }}
          >
            <span className="h-2.5 w-2.5 rounded-full border border-white/35 bg-[#0C172E]" />
            <span className="h-1.5 w-1.5 rounded-full bg-amber-100/80" />
            <span className="h-2.5 w-2.5 rounded-full border border-white/35 bg-[#0C172E]" />
            <span className="h-2.5 w-2.5 rounded-full border border-white/35 bg-[#0C172E]" />
          </div>
        )}
        <div
          className="absolute bottom-3 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border opacity-55"
          style={{ borderColor: colorHex }}
        />
      </div>

      <span className="font-mono-code absolute bottom-2.5 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300 backdrop-blur-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        Pronta entrega
      </span>
    </div>
  );
}

function MiniWatchPreview({ colorHex }: { colorHex: string }) {
  return (
    <div
      aria-hidden="true"
      className="relative mb-6 flex h-36 items-center justify-center overflow-hidden rounded-2xl border"
      style={{
        borderColor: 'var(--mf-border)',
        background: `radial-gradient(circle at 50% 42%, ${colorHex}3A 0%, var(--mf-bg) 78%)`,
      }}
    >
      {/* Vertical Bracelet Hint */}
      <div
        className="absolute h-32 w-9 rounded-md border opacity-70"
        style={{
          borderColor: 'rgba(255,255,255,0.14)',
          background: 'linear-gradient(180deg, #1b1e1c, #2b2f2d, #1b1e1c)',
        }}
      />
      {/* Beveled Watch Case & Sunburst Dial */}
      <div
        className="relative flex h-24 w-24 items-center justify-center rounded-full border-[3.5px] shadow-2xl transition-colors duration-300"
        style={{
          borderColor: colorHex,
          background: `radial-gradient(circle at 38% 35%, ${colorHex}55, #090C0B 72%)`,
        }}
      >
        {/* Inner index ring */}
        <div className="h-18 w-18 rounded-full border border-dashed border-white/25" />
        {/* Stylized 10:10 Hands */}
        <span
          className="absolute h-6 w-[2px] origin-bottom rounded-full"
          style={{
            bottom: '50%',
            transform: 'rotate(-52deg)',
            backgroundColor: colorHex,
          }}
        />
        <span
          className="absolute h-8 w-[1.5px] origin-bottom rounded-full"
          style={{
            bottom: '50%',
            transform: 'rotate(58deg)',
            backgroundColor: '#FFFFFF',
          }}
        />
        <span
          className="absolute h-2 w-2 rounded-full"
          style={{ backgroundColor: colorHex }}
        />
        {/* Winding Crown */}
        <span
          className="absolute -right-2 h-3.5 w-1.5 rounded-r-sm"
          style={{ backgroundColor: colorHex }}
        />
      </div>

      <span className="font-mono-code absolute bottom-2.5 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-medium text-amber-200 backdrop-blur-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
        Numerado · COSC
      </span>
    </div>
  );
}

export function CatalogSection({ config, onSelectProduct }: CatalogSectionProps) {
  const [category, setCategory] = useState<'lacrado' | 'seminovo'>('lacrado');
  const [selectedStorage, setSelectedStorage] = useState<Record<string, string>>({});
  const [selectedSwatch, setSelectedSwatch] = useState<Record<string, string>>({});

  const { id, eyebrow, title, subtitle, categoryLabels, products, previewKind, ctaLabel } =
    config.catalog;
  const visibleProducts = products.filter((p) => p.category === category);
  const isWatch = previewKind === 'watch';
  const isSerif = config.typography === 'editorial-serif';

  const getStorage = (productId: string, fallback: string) =>
    selectedStorage[productId] || fallback;

  const getSwatch = (productId: string, fallback: string) =>
    selectedSwatch[productId] || fallback;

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
            <h2
              className={`font-display mt-3 tracking-tight ${
                isSerif
                  ? 'text-4xl font-semibold leading-[1.06] sm:text-5xl'
                  : 'text-3xl font-extrabold leading-[1.08] sm:text-4xl'
              }`}
            >
              {title}
            </h2>
            <p className="mt-4 text-base leading-relaxed" style={{ color: 'var(--mf-text-muted)' }}>
              {subtitle}
            </p>
          </Reveal>

          <div
            role="group"
            aria-label="Filtrar coleção"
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
                      layoutId={`catalog-pill-${config.slug}`}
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
          key={`${config.slug}-${category}`}
          preset={config.motionPreset}
          className="mt-12 grid gap-6 lg:grid-cols-3"
        >
          {visibleProducts.map((product) => {
            const baseStorage = product.storageOptions[0];
            const activeCapacity = getStorage(product.id, baseStorage);
            const activeColor = getSwatch(product.id, product.swatchColors[0]);

            const basePrice = parseBRL(product.pricePix);
            const baseDelta = STORAGE_DELTAS[baseStorage] ?? 0;
            const currentDelta = STORAGE_DELTAS[activeCapacity] ?? 0;
            const extraCost =
              activeCapacity === baseStorage
                ? 0
                : Math.max(450, currentDelta - baseDelta);
            const dynamicPix = basePrice + extraCost;
            const dynamicInstallment = Math.ceil((dynamicPix * 1.07) / 12);

            return (
              <StaggerItem key={product.id} preset={config.motionPreset}>
                <SpotlightCard className="flex h-full flex-col justify-between p-6 sm:p-7">
                  <div>
                    {isWatch ? (
                      <MiniWatchPreview colorHex={activeColor} />
                    ) : (
                      <MiniPhonePreview colorHex={activeColor} brand={product.brand} />
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-code inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest"
                        style={{ color: 'var(--mf-text-muted)' }}
                      >
                        {isWatch ? (
                          <Clock
                            className="h-3.5 w-3.5"
                            style={{ color: 'var(--mf-accent)' }}
                            aria-hidden="true"
                          />
                        ) : (
                          <Smartphone
                            className="h-3.5 w-3.5"
                            style={{ color: 'var(--mf-accent)' }}
                            aria-hidden="true"
                          />
                        )}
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

                    <div className="mt-3 flex items-center gap-2.5">
                      <div className="flex items-center gap-1.5">
                        {product.swatchColors.map((hex) => {
                          const isColorActive = hex === activeColor;
                          return (
                            <button
                              key={hex}
                              type="button"
                              onClick={() =>
                                setSelectedSwatch((prev) => ({ ...prev, [product.id]: hex }))
                              }
                              aria-label={`Selecionar acabamento ${hex}`}
                              aria-pressed={isColorActive}
                              className="h-5 w-5 cursor-pointer rounded-full border transition-transform hover:scale-110"
                              style={{
                                backgroundColor: hex,
                                borderColor: isColorActive ? 'var(--mf-accent)' : 'rgba(255,255,255,0.28)',
                                boxShadow: isColorActive ? '0 0 0 2px var(--mf-accent)' : 'none',
                              }}
                            />
                          );
                        })}
                      </div>
                      <span className="text-xs" style={{ color: 'var(--mf-text-muted)' }}>
                        {product.finishHint}
                      </span>
                    </div>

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

                    <div className="mt-6">
                      <p className="font-mono-code text-[11px] uppercase tracking-wider opacity-65">
                        À vista no Pix
                      </p>
                      <motion.p
                        key={`${product.id}-${activeCapacity}`}
                        initial={{ opacity: 0.4, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="font-display mt-0.5 text-3xl font-extrabold tracking-tight sm:text-4xl"
                      >
                        {formatBRL(dynamicPix)}
                      </motion.p>
                      <p className="mt-1 text-xs font-medium" style={{ color: 'var(--mf-accent)' }}>
                        ou 12x de {formatBRL(dynamicInstallment)}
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

                  <div className="mt-7">
                    <MagneticButton
                      onClick={() => onSelectProduct(`${product.name} · ${activeCapacity}`)}
                      variant={product.featured ? 'primary' : 'secondary'}
                      className="w-full px-6 py-3.5 text-sm"
                    >
                      {ctaLabel || 'Simular troca / Comprar'}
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
