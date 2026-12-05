import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  // Relativo ('./') funciona tanto em https://usuario.github.io/repo/ quanto em domínio próprio
  base: process.env.VITE_BASE_PATH || './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 850,
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ['motion', 'lenis'],
          icons: ['lucide-react'],
          'three-core': ['three'],
          'three-ecosystem': ['@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
});
