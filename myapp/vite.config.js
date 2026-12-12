import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 3000, strictPort: true, open: true },
  // firebase.json deploys from build/
  // SignedInArea holds the whole exercise library (about 195 kB compressed)
  build: { outDir: 'build', chunkSizeWarningLimit: 1000 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    testTimeout: 15000,
  },
});
