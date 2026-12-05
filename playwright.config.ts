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
    },
  },
  reporter: 'list',
});
