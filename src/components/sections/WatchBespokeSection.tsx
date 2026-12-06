import { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Compass, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import {
  MagneticButton,
  Reveal,
  SpotlightCard,
} from '@/components/motion/MotionPrimitives';
import type { SiteConfig } from '@/types/siteConfig';

interface WatchBespokeSectionProps {
  config: SiteConfig;
  activeFinishName: string;
  onReserveEdition: (editionLabel: string, engravingNote: string) => void;
}

const WATCH_MODELS = [
  { id: 'k09-chrono', label: 'Chronographe K-09', basePrice: 18900 },
  { id: 'k12-skeleton', label: 'Squelette Réserve 72h', basePrice: 24600 },
  { id: 'k05-diver', label: 'Nautique 300M Cerâmica', basePrice: 14800 },
  { id: 'k03-dress', label: 'Classique Ultra-Thin', basePrice: 12900 },
] as const;

const CASE_SIZES = [
  { id: '38mm', label: '38mm · Clássico', fitNote: 'Elegância discreta sob o punho social', delta: 0, diameterPx: 76 },
  { id: '40mm', label: '40mm · Equilíbrio', fitNote: 'Proporção áurea para uso diário e gala', delta: 600, diameterPx: 86 },
  { id: '42mm', label: '42mm · Presença', fitNote: 'Leitura ampla e presença esportiva marcante', delta: 1200, diameterPx: 96 },
] as const;

const STRAPS = [
  { id: 'metal', label: 'Bracelete Integrado em Aço/Ouro', delta: 0 },
  { id: 'leather', label: 'Couro Aligátor Italiano Costurado', delta: -450 },
  { id: 'fkm', label: 'Borracha FKM Vulcanizada + Fecho Deployant', delta: -800 },
] as const;

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

export function WatchBespokeSection({
  config,
  activeFinishName,
  onReserveEdition,
}: WatchBespokeSectionProps) {
  const [modelId, setModelId] = useState<string>('k09-chrono');
  const [sizeId, setSizeId] = useState<string>('40mm');
  const [strapId, setStrapId] = useState<string>('metal');
  const [engraving, setEngraving] = useState<string>('M. ARIZA · 2026');

  const configResult = useMemo(() => {
    const model = WATCH_MODELS.find((m) => m.id === modelId) ?? WATCH_MODELS[0];
    const size = CASE_SIZES.find((s) => s.id === sizeId) ?? CASE_SIZES[1];
    const strap = STRAPS.find((st) => st.id === strapId) ?? STRAPS[0];

    const totalPix = Math.max(8500, model.basePrice + size.delta + strap.delta);
    const installment12x = Math.ceil((totalPix * 1.06) / 12);

    return { model, size, strap, totalPix, installment12x };
  }, [modelId, sizeId, strapId]);

  const handleReserve = () => {
    const label = `${configResult.model.label} · ${configResult.size.id} (${activeFinishName})`;
    const note = `Pulseira: ${configResult.strap.label}${
      engraving.trim() ? ` · Gravação verso: "${engraving.trim().toUpperCase()}"` : ''
    }`;
    onReserveEdition(label, note);
  };

  return (
    <section
      id="atelier-bespoke"
      className="border-y py-20 sm:py-28"
      style={{
        borderColor: 'var(--mf-border)',
        backgroundColor: 'color-mix(in srgb, var(--mf-surface) 42%, transparent)',
      }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal preset={config.motionPreset} className="max-w-2xl">
          <p
            className="font-mono-code inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: 'var(--mf-accent)' }}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Atelier Bespoke · Personalização Exclusiva
          </p>
          <h2 className="font-display mt-3 text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl">
            Configure o caimento no pulso e grave sua assinatura no verso da caixa
          </h2>
          <p className="mt-4 text-base leading-relaxed" style={{ color: 'var(--mf-text-muted)' }}>
            Cada peça é ajustada sob medida por nossos relojoeiros, numerada individualmente e entregue com certificado cronométrico.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Configurator Form (7 cols) */}
          <SpotlightCard className="p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="watch-model-select"
                  className="font-mono-code block text-[11px] font-semibold uppercase tracking-widest opacity-75"
                >
                  1. Selecione a Referência / Calibre
                </label>
                <select
                  id="watch-model-select"
                  value={modelId}
                  onChange={(e) => setModelId(e.target.value)}
                  className="mt-2.5 w-full rounded-xl border px-4 py-3.5 text-sm font-medium outline-none transition-colors"
                  style={{
                    borderColor: 'var(--mf-border)',
                    backgroundColor: 'var(--mf-bg)',
                    color: 'var(--mf-text)',
                  }}
                >
                  {WATCH_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} — {formatBRL(m.basePrice)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="font-mono-code block text-[11px] font-semibold uppercase tracking-widest opacity-75">
                  2. Diâmetro da Caixa (Proporção de Pulso)
                </span>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                  {CASE_SIZES.map((sz) => {
                    const active = sz.id === sizeId;
                    return (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setSizeId(sz.id)}
                        aria-pressed={active}
                        className="cursor-pointer rounded-xl border px-3.5 py-3 text-left transition-colors"
                        style={{
                          borderColor: active ? 'var(--mf-accent)' : 'var(--mf-border)',
                          backgroundColor: active ? 'var(--mf-accent-soft)' : 'var(--mf-bg)',
                        }}
                      >
                        <p
                          className="font-mono-code text-xs font-bold"
                          style={{ color: active ? 'var(--mf-accent)' : 'var(--mf-text)' }}
                        >
                          {sz.label}
                        </p>
                        <p className="mt-1 text-[11px] leading-snug opacity-70">{sz.fitNote}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="font-mono-code block text-[11px] font-semibold uppercase tracking-widest opacity-75">
                  3. Pulseira & Fecho
                </span>
                <div className="mt-2.5 grid gap-2">
                  {STRAPS.map((st) => {
                    const active = st.id === strapId;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setStrapId(st.id)}
                        aria-pressed={active}
                        className="flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-colors sm:text-sm"
                        style={{
                          borderColor: active ? 'var(--mf-accent)' : 'var(--mf-border)',
                          backgroundColor: active ? 'var(--mf-accent-soft)' : 'var(--mf-bg)',
                          color: active ? 'var(--mf-text)' : 'var(--mf-text-muted)',
                        }}
                      >
                        <span>{st.label}</span>
                        <span
                          className="font-mono-code text-[11px]"
                          style={{ color: active ? 'var(--mf-accent)' : undefined }}
                        >
                          {st.delta === 0 ? 'Incluso' : formatBRL(st.delta)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="watch-engraving"
                  className="font-mono-code block text-[11px] font-semibold uppercase tracking-widest opacity-75"
                >
                  4. Gravação Cortesia no Fundo da Caixa (até 18 caracteres)
                </label>
                <input
                  id="watch-engraving"
                  type="text"
                  maxLength={18}
                  value={engraving}
                  onChange={(e) => setEngraving(e.target.value)}
                  placeholder="Ex.: J. SILVA · 2026"
                  className="font-mono-code mt-2.5 w-full rounded-xl border px-4 py-3 text-sm uppercase tracking-widest outline-none transition-colors"
                  style={{
                    borderColor: 'var(--mf-border)',
                    backgroundColor: 'var(--mf-bg)',
                    color: 'var(--mf-text)',
                  }}
                />
              </div>
            </div>
          </SpotlightCard>

          {/* Live Engraved Caseback Medallion & Quote Card (5 cols) */}
          <SpotlightCard className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <div>
              <span
                className="font-mono-code inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: 'var(--mf-accent-soft)',
                  color: 'var(--mf-accent)',
                }}
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Prévia da Caixa · {configResult.size.id}
              </span>

              {/* Live Brushed Metallic Caseback Engraving Preview */}
              <div
                className="mt-6 flex flex-col items-center justify-center rounded-2xl border p-6"
                style={{
                  borderColor: 'var(--mf-border)',
                  background:
                    'radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--mf-accent) 18%, transparent), var(--mf-bg) 75%)',
                }}
              >
                <motion.div
                  animate={{
                    width: configResult.size.diameterPx * 1.45,
                    height: configResult.size.diameterPx * 1.45,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  className="relative flex flex-col items-center justify-center rounded-full border-4 text-center shadow-2xl"
                  style={{
                    borderColor: 'var(--mf-accent)',
                    background:
                      'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.14), #131614 68%)',
                  }}
                >
                  <span className="font-mono-code text-[8px] uppercase tracking-[0.24em] opacity-60">
                    MAISON KRONOS
                  </span>
                  <span
                    className="font-mono-code mt-1.5 max-w-[80%] truncate text-[11px] font-bold uppercase tracking-[0.16em]"
                    style={{ color: 'var(--mf-accent)' }}
                  >
                    {engraving.trim() || 'EDITION N° 042'}
                  </span>
                  <span className="font-mono-code mt-1 text-[8px] uppercase tracking-widest opacity-55">
                    {configResult.size.id} · SWISS CALIBRE
                  </span>
                </motion.div>
                <p className="mt-3 text-[11px]" style={{ color: 'var(--mf-text-muted)' }}>
                  Acabamento selecionado no 3D: <strong className="text-white">{activeFinishName}</strong>
                </p>
              </div>

              <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--mf-border)' }}>
                <p className="font-mono-code text-[11px] uppercase tracking-wider opacity-65">
                  Investimento à vista (Pix / TED)
                </p>
                <motion.p
                  key={configResult.totalPix}
                  initial={{ opacity: 0.4, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="font-display mt-1 text-4xl font-semibold tracking-tight sm:text-5xl"
                  style={{ color: 'var(--mf-accent)' }}
                >
                  {formatBRL(configResult.totalPix)}
                </motion.p>
                <p className="mt-1 text-sm" style={{ color: 'var(--mf-text-muted)' }}>
                  ou em até <strong className="text-white">12x de {formatBRL(configResult.installment12x)}</strong>
                </p>
              </div>

              <ul className="mt-5 space-y-2 text-xs" style={{ color: 'var(--mf-text-muted)' }}>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--mf-accent)' }} aria-hidden="true" />
                  Estojo em madeira nobre + certificado COSC numerado
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--mf-accent)' }} aria-hidden="true" />
                  Garantia internacional de 5 anos + revisão de cortesia
                </li>
              </ul>
            </div>

            <div className="mt-7">
              <MagneticButton onClick={handleReserve} className="w-full px-6 py-4 text-sm">
                Reservar peça & agendar concierge
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
