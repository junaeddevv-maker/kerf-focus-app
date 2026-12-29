import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Supports both root deploys and GitHub Pages subpath (/kerf-focus-app/) via VITE_BASE_PATH.
const base = process.env.VITE_BASE_PATH || './';

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: false,
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          zod: ['zod'],
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
});
