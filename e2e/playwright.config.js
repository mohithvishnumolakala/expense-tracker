const { defineConfig, devices } = require('@playwright/test');
const path = require('path');

const AUTH_FILE = path.join(__dirname, '.auth', 'user.json');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1, // one shared database: run tests one at a time
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.js/ },
    {
      name: 'chromium',
      testIgnore: /api\/.*/,
      use: { ...devices['Desktop Chrome'], storageState: AUTH_FILE },
      dependencies: ['setup'],
    },
    {
      name: 'api',
      testMatch: /api\/.*\.spec\.js/,
    },
    // To run other browsers, uncomment:
    // { name: 'firefox', testIgnore: /api\/.*/, use: { ...devices['Desktop Firefox'], storageState: AUTH_FILE }, dependencies: ['setup'] },
    // { name: 'webkit', testIgnore: /api\/.*/, use: { ...devices['Desktop Safari'], storageState: AUTH_FILE }, dependencies: ['setup'] },
  ],
  webServer: [
    {
      command: 'npm run start',
      cwd: path.join(__dirname, '..', 'server'),
      url: 'http://localhost:5000/api/health',
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: {
        NODE_ENV: 'development',
        E2E: 'true',
        PORT: '5000',
        DB_FILE: 'data/e2e.sqlite3',
        JWT_SECRET: 'e2e-test-secret',
        CLIENT_ORIGIN: 'http://localhost:5173',
      },
    },
    {
      command: 'npm run dev',
      cwd: path.join(__dirname, '..', 'client'),
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
