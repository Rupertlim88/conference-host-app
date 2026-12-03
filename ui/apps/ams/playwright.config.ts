import nextEnv from "@next/env";
import { defineConfig, devices } from "@playwright/test";

// The tests sign in through the backend, so they need the same settings as the app.
nextEnv.loadEnvConfig(import.meta.dirname);

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3001";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  use: { baseURL, trace: "retain-on-failure" },
  reporter: [["list"]],
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "computer", use: { viewport: { width: 1280, height: 900 } } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : // The tests drive the UI, which the demo hides unless this setting shows it.
      { command: "npm run start", env: { HOST_SHOW_UI: "true" }, url: baseURL, reuseExistingServer: !process.env.CI, timeout: 90_000 },
});
