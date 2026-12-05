import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://localhost:3100', trace: 'retain-on-failure' },
  workers: 1,
  webServer: {
    command: 'pnpm dev --port 3100',
    url: 'http://localhost:3100/en',
    reuseExistingServer: false,
    env: {
      NEXT_DIST_DIR: '.next-e2e',
      SITE_URL: 'http://localhost:3100',
      RECIPIENT_EVM: '0x1111111111111111111111111111111111111111',
      RECIPIENT_SOLANA: 'GmaDrppBC7P5ARKV8g3djiwP89vz1jLK23V2GBjuAEGB',
      RECIPIENT_BTC: 'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
    },
  },
  reporter: 'list',
});
