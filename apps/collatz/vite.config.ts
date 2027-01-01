import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { offline } from '../../scripts/vite-offline.mjs';
import { shell } from '../../scripts/vite-shell.mjs';

export default defineConfig({
  plugins: [react(), shell(), offline('collatz')],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3002,
  },
  build: {
    target: 'esnext',
    minify: 'esbuild',
  },
});
