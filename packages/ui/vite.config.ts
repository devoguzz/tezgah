import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    assetsInlineLimit: 0,
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      name: 'TezgahUI',
      formats: ['es'],
      fileName: 'index',
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        '@tanstack/react-table',
        'recharts',
        'lucide-react',
        'motion',
        'motion/react',
      ],
      output: {
        banner: '"use client";',
        assetFileNames: (assetInfo) => {
          if (assetInfo.names.some((n) => n.endsWith('.woff2'))) {
            return 'fonts/[name][extname]';
          }
          if (assetInfo.names.some((n) => n.endsWith('.css'))) {
            return 'index[extname]';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
