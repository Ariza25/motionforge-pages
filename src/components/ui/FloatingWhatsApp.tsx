import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface FloatingWhatsAppProps {
  onClick: () => void;
}

export function FloatingWhatsApp({ onClick }: FloatingWhatsAppProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 3.4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={onClick}
          initial={{ opacity: 0, y: 18, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.92 }}
          transition={{ duration: 0.25 }}
          aria-label="Abrir atendimento rápido no WhatsApp"
          className="fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-3 text-xs font-bold shadow-2xl backdrop-blur-xl transition-transform hover:scale-105 sm:text-sm"
          style={{
            borderColor: 'color-mix(in srgb, var(--mf-accent) 45%, var(--mf-border))',
            backgroundColor: 'color-mix(in srgb, var(--mf-surface-elevated) 92%, transparent)',
            color: 'var(--mf-text)',
          }}
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
          <MessageCircle className="h-4 w-4" style={{ color: 'var(--mf-accent)' }} aria-hidden="true" />
          <span className="hidden sm:inline">Especialista Online</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
