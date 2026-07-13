import { defineConfig, devices } from '@playwright/test';

/**
 * Two kinds of suites live here:
 *  - tests/ui/**   -> runs against the SauceDemo UI (https://www.saucedemo.com), needs a browser
 *  - tests/api/**  -> runs against JSONPlaceholder REST API, no browser needed at all
 *
 * Each gets its own `baseURL`, and the UI suite is duplicated across
 * desktop browsers + one mobile-viewport emulation project to demonstrate
 * cross-browser / cross-platform coverage.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['blob'], ['github']] : [['html', { open: 'never' }], ['list']],

  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // --- UI suite: SauceDemo, across browsers + one mobile viewport ---
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://www.saucedemo.com' },
    },
    {
      name: 'firefox',
      testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'], baseURL: 'https://www.saucedemo.com' },
    },
    {
      name: 'webkit',
      testDir: './tests/ui',
      use: { ...devices['Desktop Safari'], baseURL: 'https://www.saucedemo.com' },
    },
    {
      // Mobile *web* emulation (viewport, touch, UA) — not a native app driver.
      name: 'mobile-chrome',
      testDir: './tests/ui',
      use: { ...devices['Pixel 7'], baseURL: 'https://www.saucedemo.com' },
    },

    // --- API suite: JSONPlaceholder, no browser needed ---
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: 'https://jsonplaceholder.typicode.com' },
    },
  ],
});
