import { defineConfig } from "@playwright/test";

export default defineConfig({
  reporter: [["list"], ["html", { open: "never" }]],
  retries: 0,
  testDir: "./tests/e2e",
  // Look-parity goldens are Linux/container-only; they have their own config
  // (playwright.look-parity.config.ts) and must never join a local e2e run.
  testIgnore: "**/look-parity/**",
  timeout: 30_000,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    headless: true,
    trace: "retain-on-failure",
  },
});
