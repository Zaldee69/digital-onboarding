import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  reporter: "html",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  // Run against a production build, not `next dev`: dev mode's Fast Refresh/instrumentation
  // overhead causes real, reproducible event-timing flakiness under WebKit (confirmed empirically
  // — a blur handler intermittently never fires in dev mode but is 100% deterministic against a
  // production server), matching Next.js's own guidance to test e2e against production code.
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000/register",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
