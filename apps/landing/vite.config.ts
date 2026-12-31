import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { offline } from '../../scripts/vite-offline.mjs';

export default defineConfig({
  plugins: [react(), offline('landing')],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
  },
  build: {
    target: 'esnext',
    minify: 'esbuild',
  },
});
