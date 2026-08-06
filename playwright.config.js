import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  globalTeardown: "./tests/e2e/cleanup-auth-sessions.js",
  testDir: "./tests/e2e",
  // The authenticated matrix reuses ten role sessions across desktop/mobile.
  // One worker keeps login setup deterministic and below the production-like limiter.
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  outputDir: "../output/playwright/test-results",
  reporter: [["list"], ["html", { outputFolder: "../output/playwright/report", open: "never" }]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
