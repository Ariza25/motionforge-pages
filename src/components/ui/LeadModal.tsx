import { useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, MessageCircle, Send, X } from 'lucide-react';
import type { SiteConfig } from '@/types/siteConfig';

let cachedSupportsDisplayTransition: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) {
    return cachedSupportsDisplayTransition;
  }
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedSupportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

interface LeadModalProps {
  config: SiteConfig;
  open: boolean;
  preselectedService?: string;
  preselectedTradeIn?: string;
  onClose: () => void;
}

export function LeadModal({
  config,
  open,
  preselectedService,
  preselectedTradeIn,
  onClose,
}: LeadModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [service, setService] = useState(
    preselectedService || config.modal.serviceOptions[0] || ''
  );
  const [tradeInModel, setTradeInModel] = useState(preselectedTradeIn || '');
  const [submitted, setSubmitted] = useState(false);

  const options = preselectedService && !config.modal.serviceOptions.includes(preselectedService)
    ? [preselectedService, ...config.modal.serviceOptions]
    : config.modal.serviceOptions;

  useEffect(() => {
    setService(preselectedService || config.modal.serviceOptions[0] || '');
  }, [preselectedService, config.slug, config.modal.serviceOptions]);

  useEffect(() => {
    if (preselectedTradeIn !== undefined) {
      setTradeInModel(preselectedTradeIn);
    }
  }, [preselectedTradeIn]);

  const animatedClose = async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      onClose();
      return;
    }

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 450)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }

    dialog.close();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setSubmitted(false);
      dialog.removeAttribute('data-closing');
      dialog.showModal();
    } else if (!open && dialog.open) {
      void animatedClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    const handleCancel = (event: Event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        void animatedClose();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);

    let cleanupOutside: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          void animatedClose();
        }
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupOutside = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      cleanupOutside?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const buildWhatsAppUrl = () => {
    const cleanPhone = (config.brand.whatsappNumber || '5511999999999').replace(/\D/g, '');
    const itemLabel = config.modal.serviceLabel || 'Modelo de interesse';
    const text = encodeURIComponent(
      `Olá ${config.brand.name}! Sou ${name || 'cliente'}.\n${itemLabel}: ${service}\nWhatsApp: ${contact}${
        tradeInModel ? `\nDetalhes: ${tradeInModel}` : ''
      }`
    );
    return `https://wa.me/${cleanPhone}?text=${text}`;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="mf-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span
              className="font-mono-code inline-flex items-center rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--mf-accent-soft)',
                color: 'var(--mf-accent)',
              }}
            >
              {config.brand.name}
            </span>
            <h1 id={titleId} className="font-display mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {submitted ? config.modal.successTitle : config.modal.title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--mf-text-muted)' }}>
              {submitted ? config.modal.successMessage : config.modal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void animatedClose()}
            aria-label="Fechar janela"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors hover:opacity-80"
            style={{
              borderColor: 'var(--mf-border)',
              backgroundColor: 'var(--mf-surface)',
              color: 'var(--mf-text)',
            }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 space-y-5">
            <div
              className="flex items-start gap-3 rounded-2xl border p-4"
              style={{
                borderColor: 'color-mix(in srgb, var(--mf-accent) 45%, var(--mf-border))',
                backgroundColor: 'var(--mf-accent-soft)',
              }}
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0"
                style={{ color: 'var(--mf-accent)' }}
                aria-hidden="true"
              />
              <div className="text-sm">
                <p className="font-semibold">Cotação pronta para envio:</p>
                <p className="mt-1 opacity-85">
                  {name} · {service}
                  {tradeInModel ? ` · Troca: ${tradeInModel}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-transform hover:scale-[1.01]"
                style={{
                  backgroundColor: 'var(--mf-accent)',
                  color: 'var(--mf-accent-text)',
                }}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Finalizar no WhatsApp
              </a>
              <button
                type="button"
                onClick={() => void animatedClose()}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border px-5 py-3 text-sm font-medium transition-opacity hover:opacity-80"
                style={{
                  borderColor: 'var(--mf-border)',
                  color: 'var(--mf-text)',
                }}
              >
                Fechar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="mf-lead-name" className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                  Seu nome
                </label>
                <input
                  id="mf-lead-name"
                  type="text"
                  required
                  autoFocus
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Lucas Ferreira"
                  className="mt-1.5 w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors"
                  style={{
                    borderColor: 'var(--mf-border)',
                    backgroundColor: 'var(--mf-surface)',
                    color: 'var(--mf-text)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="mf-lead-contact" className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                  WhatsApp
                </label>
                <input
                  id="mf-lead-contact"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="mt-1.5 w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors"
                  style={{
                    borderColor: 'var(--mf-border)',
                    backgroundColor: 'var(--mf-surface)',
                    color: 'var(--mf-text)',
                  }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="mf-lead-service" className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                {config.modal.serviceLabel || 'Modelo de interesse'}
              </label>
              <select
                id="mf-lead-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="mt-1.5 w-full rounded-xl border px-3.5 py-3 text-sm outline-none transition-colors"
                style={{
                  borderColor: 'var(--mf-border)',
                  backgroundColor: 'var(--mf-surface)',
                  color: 'var(--mf-text)',
                }}
              >
                {options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mf-lead-tradein" className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                {config.modal.extraFieldLabel || 'Observação / Personalização (opcional)'}
              </label>
              <input
                id="mf-lead-tradein"
                type="text"
                value={tradeInModel}
                onChange={(e) => setTradeInModel(e.target.value)}
                placeholder={
                  config.modal.extraFieldPlaceholder ||
                  'Ex.: Detalhes do pedido ou preferência de atendimento'
                }
                className="mt-1.5 w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors"
                style={{
                  borderColor: 'var(--mf-border)',
                  backgroundColor: 'var(--mf-surface)',
                  color: 'var(--mf-text)',
                }}
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-transform hover:scale-[1.01] active:scale-[0.99]"
              style={{
                backgroundColor: 'var(--mf-accent)',
                color: 'var(--mf-accent-text)',
              }}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {config.modal.submitLabel}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
