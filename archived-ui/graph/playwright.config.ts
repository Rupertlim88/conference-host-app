import nextEnv from "@next/env";
import { defineConfig } from "@playwright/test";

// The app builds its backend from the same settings as when it runs.
nextEnv.loadEnvConfig(import.meta.dirname);

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3001";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  use: {
    baseURL,
    trace: "retain-on-failure",
    // A browser already on the machine, as the graph's own tests use.
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  reporter: [["list"]],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : { command: "npm run start", url: baseURL, reuseExistingServer: !process.env.CI, timeout: 90_000 },
});
