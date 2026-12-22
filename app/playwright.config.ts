import { defineConfig, devices } from '@playwright/test';

// Testa o build da demo pública. Usa o Chrome instalado (também presente nas máquinas da Action).
const saida = 'node_modules/.cache/e2e-dist';
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: 'list',
  outputDir: 'node_modules/.cache/e2e-resultados',
  use: { baseURL: 'http://localhost:4175', channel: 'chrome', locale: 'pt-BR', timezoneId: 'America/Fortaleza', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'celular', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: {
    command: `npx vite build --outDir ${saida} --emptyOutDir && npx vite preview --outDir ${saida} --port 4175 --strictPort`,
    env: { VITE_DEMO_ESTATICA: '1' },
    url: 'http://localhost:4175',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
