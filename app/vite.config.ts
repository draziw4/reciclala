import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { demoAuth } from './demo-auth.mjs';

export default defineConfig({
  plugins: [react(), demoAuth()],
  base: './',
  server: { port: 5173 },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
} as never);
