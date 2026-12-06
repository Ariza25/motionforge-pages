import { useMemo, useState } from 'react';
import { ArrowRightLeft, ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import {
  MagneticButton,
  Reveal,
  SpotlightCard,
} from '@/components/motion/MotionPrimitives';
import type { SiteConfig } from '@/types/siteConfig';

interface TradeInCalculatorProps {
  config: SiteConfig;
  onReserveTradeIn: (targetModel: string, tradeInSummary: string) => void;
}

const USED_DEVICES = [
  { id: 'ip15pm', label: 'iPhone 15 Pro Max', baseValue: 4950 },
  { id: 'ip15p', label: 'iPhone 15 Pro', baseValue: 4200 },
  { id: 'ip14pm', label: 'iPhone 14 Pro Max', baseValue: 3700 },
  { id: 'ip14p', label: 'iPhone 14 Pro', baseValue: 3250 },
  { id: 'ip13p', label: 'iPhone 13 Pro', baseValue: 2550 },
  { id: 'ip13', label: 'iPhone 13', baseValue: 1850 },
  { id: 's24u', label: 'Galaxy S24 Ultra', baseValue: 3900 },
  { id: 's23u', label: 'Galaxy S23 Ultra', baseValue: 2850 },
] as const;

const STORAGES = [
  { id: '128GB', bonus: 0 },
  { id: '256GB', bonus: 300 },
  { id: '512GB', bonus: 650 },
] as const;

const CONDITIONS = [
  { id: 'impecavel', label: 'Impecável · Bat. 90%+', multiplier: 1.0 },
  { id: 'muito-bom', label: 'Muito bom · Bat. 82–89%', multiplier: 0.9 },
  { id: 'marcas-leves', label: 'Sinais leves · Bat. <82%', multiplier: 0.78 },
] as const;

const TARGET_UPGRADES = [
  { id: 'ip16pm', label: 'iPhone 16 Pro Max · 256GB', pixPrice: 8490 },
  { id: 'ip16p', label: 'iPhone 16 Pro · 256GB', pixPrice: 7290 },
  { id: 's25u', label: 'Galaxy S25 Ultra · 256GB', pixPrice: 6890 },
  { id: 'ip15pm-semi', label: 'iPhone 15 Pro Max · 256GB (Semi A+)', pixPrice: 5890 },
] as const;

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

export function TradeInCalculator({ config, onReserveTradeIn }: TradeInCalculatorProps) {
  const [usedId, setUsedId] = useState<string>('ip14p');
  const [storageId, setStorageId] = useState<string>('256GB');
  const [conditionId, setConditionId] = useState<string>('impecavel');
  const [targetId, setTargetId] = useState<string>('ip16pm');

  const calculation = useMemo(() => {
    const used = USED_DEVICES.find((d) => d.id === usedId) ?? USED_DEVICES[0];
    const storage = STORAGES.find((s) => s.id === storageId) ?? STORAGES[1];
    const condition = CONDITIONS.find((c) => c.id === conditionId) ?? CONDITIONS[0];
    const target = TARGET_UPGRADES.find((t) => t.id === targetId) ?? TARGET_UPGRADES[0];

    const rawCredit = Math.round(((used.baseValue + storage.bonus) * condition.multiplier) / 50) * 50;
    const credit = Math.min(rawCredit, target.pixPrice - 500);
    const differencePix = Math.max(0, target.pixPrice - credit);
    const installment12x = Math.ceil((differencePix * 1.08) / 12);

    return {
      used,
      storage,
      condition,
      target,
      credit,
      differencePix,
      installment12x,
    };
  }, [usedId, storageId, conditionId, targetId]);

  const handleConfirm = () => {
    const summary = `${calculation.used.label} ${calculation.storage.id} (${calculation.condition.label}) · Crédito est. ${formatBRL(calculation.credit)}`;
    onReserveTradeIn(calculation.target.label, summary);
  };

  return (
    <section
      id="simulador-troca"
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
            <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Simulador Instantâneo · Trade-In
          </p>
          <h2 className="font-display mt-3 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl">
            Descubra em segundos quanto seu celular usado vale na troca
          </h2>
          <p className="mt-4 text-base leading-relaxed" style={{ color: 'var(--mf-text-muted)' }}>
            Selecione seu aparelho atual e veja na hora a diferença no Pix ou em 12x sem burocracia.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Interactive Controls (7 cols) */}
          <SpotlightCard className="p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-6">
              {/* Step 1: Current Device */}
              <div>
                <label
                  htmlFor="tradein-current"
                  className="font-mono-code block text-[11px] font-semibold uppercase tracking-widest opacity-75"
                >
                  1. Qual é o seu celular atual?
                </label>
                <select
                  id="tradein-current"
                  value={usedId}
                  onChange={(e) => setUsedId(e.target.value)}
                  className="mt-2.5 w-full rounded-xl border px-4 py-3.5 text-sm font-medium outline-none transition-colors"
                  style={{
                    borderColor: 'var(--mf-border)',
                    backgroundColor: 'var(--mf-bg)',
                    color: 'var(--mf-text)',
                  }}
                >
                  {USED_DEVICES.map((device) => (
                    <option key={device.id} value={device.id}>
                      {device.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 2: Storage & Condition */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <span className="font-mono-code block text-[11px] font-semibold uppercase tracking-widest opacity-75">
                    2. Armazenamento
                  </span>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {STORAGES.map((st) => {
                      const active = st.id === storageId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setStorageId(st.id)}
                          aria-pressed={active}
                          className="font-mono-code cursor-pointer rounded-xl border py-2.5 text-xs font-semibold transition-colors"
                          style={{
                            borderColor: active ? 'var(--mf-accent)' : 'var(--mf-border)',
                            backgroundColor: active ? 'var(--mf-accent-soft)' : 'var(--mf-bg)',
                            color: active ? 'var(--mf-accent)' : 'var(--mf-text-muted)',
                          }}
                        >
                          {st.id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="font-mono-code block text-[11px] font-semibold uppercase tracking-widest opacity-75">
                    3. Estado & Bateria
                  </span>
                  <div className="mt-2.5 flex flex-col gap-2">
                    {CONDITIONS.map((cond) => {
                      const active = cond.id === conditionId;
                      return (
                        <button
                          key={cond.id}
                          type="button"
                          onClick={() => setConditionId(cond.id)}
                          aria-pressed={active}
                          className="cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors"
                          style={{
                            borderColor: active ? 'var(--mf-accent)' : 'var(--mf-border)',
                            backgroundColor: active ? 'var(--mf-accent-soft)' : 'var(--mf-bg)',
                            color: active ? 'var(--mf-accent)' : 'var(--mf-text-muted)',
                          }}
                        >
                          {cond.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Step 4: Target Upgrade */}
              <div>
                <span className="font-mono-code block text-[11px] font-semibold uppercase tracking-widest opacity-75">
                  4. Qual modelo novo você quer levar?
                </span>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {TARGET_UPGRADES.map((item) => {
                    const active = item.id === targetId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTargetId(item.id)}
                        aria-pressed={active}
                        className="flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-colors"
                        style={{
                          borderColor: active ? 'var(--mf-accent)' : 'var(--mf-border)',
                          backgroundColor: active ? 'var(--mf-accent-soft)' : 'var(--mf-bg)',
                          color: active ? 'var(--mf-text)' : 'var(--mf-text-muted)',
                        }}
                      >
                        <span>{item.label}</span>
                        <span
                          className="font-mono-code text-[11px]"
                          style={{ color: active ? 'var(--mf-accent)' : undefined }}
                        >
                          {formatBRL(item.pixPrice)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* Live Calculated Offer Card (5 cols) */}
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
                Estimativa em Tempo Real
              </span>

              <div
                className="mt-6 rounded-2xl border p-5"
                style={{
                  borderColor: 'color-mix(in srgb, var(--mf-accent) 35%, var(--mf-border))',
                  backgroundColor: 'var(--mf-bg)',
                }}
              >
                <p className="font-mono-code text-[11px] uppercase tracking-wider opacity-65">
                  Crédito estimado do seu {calculation.used.label}
                </p>
                <motion.p
                  key={calculation.credit}
                  initial={{ opacity: 0.4, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="font-display mt-1 text-3xl font-extrabold tracking-tight text-emerald-400 sm:text-4xl"
                >
                  - {formatBRL(calculation.credit)}
                </motion.p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span style={{ color: 'var(--mf-text-muted)' }}>Valor do {calculation.target.label}</span>
                  <span className="font-mono-code font-semibold">
                    {formatBRL(calculation.target.pixPrice)}
                  </span>
                </div>
                <div
                  className="border-t pt-4"
                  style={{ borderColor: 'var(--mf-border)' }}
                >
                  <p className="font-mono-code text-[11px] uppercase tracking-wider opacity-65">
                    Você paga apenas a diferença no Pix
                  </p>
                  <motion.p
                    key={calculation.differencePix}
                    initial={{ opacity: 0.4, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className="font-display mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl"
                    style={{ color: 'var(--mf-accent)' }}
                  >
                    {formatBRL(calculation.differencePix)}
                  </motion.p>
                  <p className="mt-1.5 text-sm font-medium" style={{ color: 'var(--mf-text-muted)' }}>
                    ou em até <strong className="text-white">12x de {formatBRL(calculation.installment12x)}</strong> no cartão
                  </p>
                </div>
              </div>

              <ul className="mt-6 space-y-2 text-xs" style={{ color: 'var(--mf-text-muted)' }}>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  Avaliação final transparente na entrega ou showroom
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  Transferência completa de dados incluída sem custo
                </li>
              </ul>
            </div>

            <div className="mt-7">
              <MagneticButton onClick={handleConfirm} className="w-full px-6 py-4 text-sm">
                Garantir esta simulação no WhatsApp
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
