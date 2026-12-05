import { defineConfig } from "@playwright/test";

const servers = [
  { command: "bun run --filter @lean/api dev", url: "http://localhost:3001/api/v1/health" },
  { command: "bun run --filter @lean/web dev", url: "http://localhost:3000/login" },
  { command: "bun run --filter @lean/admin dev", url: "http://localhost:3002/login" },
];

export default defineConfig({
  testDir: "./tests/uat",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 1,
  // Rate-limited logins wait out a ~60s throttle window before retrying.
  timeout: 120_000,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: {
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    actionTimeout: 10_000,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  webServer: servers.map((server) => ({
    ...server,
    reuseExistingServer: true,
    timeout: 120_000,
  })),
});
