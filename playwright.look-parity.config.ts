import { defineConfig } from "@playwright/test";
import { LOOK_PARITY_DB_URL } from "./scripts/look-parity/fixture-config";

/**
 * Look-parity screenshots for the Panda -> vanilla-extract port (issues #274,
 * #276). Separate from `playwright.config.ts` on purpose: these tests compare
 * against goldens captured inside the pinned Playwright image on Linux, so a
 * local `bun run test:e2e` must not pick them up and fail on font stacks.
 *
 * Goldens: tests/e2e/look-parity/__screenshots__/<project>/<route>.png
 * Regenerate in CI (workflow_dispatch with `update_snapshots`), never locally.
 */

const DEFAULT_BASE_URL = "http://127.0.0.1:3000";

const baseURL = process.env.LOOK_PARITY_BASE_URL ?? DEFAULT_BASE_URL;

/** Viewports sit inside the Panda mobile/tablet bands, not on the breakpoint. */
const LOOK_PARITY_VIEWPORTS = [
  { height: 844, name: "mobile", width: 390 },
  { height: 1024, name: "tablet", width: 768 },
  { height: 800, name: "desktop", width: 1280 },
] as const;

export default defineConfig({
  expect: {
    // `fullPage` and `mask` are per-assertion options, not config options.
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      scale: "css",
    },
  },
  projects: LOOK_PARITY_VIEWPORTS.map(({ height, name, width }) => ({
    name,
    use: {
      colorScheme: "light",
      deviceScaleFactor: 1,
      locale: "en-US",
      timezoneId: "UTC",
      viewport: { height, width },
    },
  })),
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report/look-parity" }],
  ],
  retries: 0,
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  testDir: "./tests/e2e/look-parity",
  timeout: 60_000,
  use: {
    baseURL,
    headless: true,
    trace: "retain-on-failure",
  },
  // A pre-started server (CI builds first; local container runs reuse one).
  webServer: process.env.LOOK_PARITY_BASE_URL
    ? undefined
    : {
        command: "bun run start",
        env: {
          TURSO_DATABASE_URL:
            process.env.TURSO_DATABASE_URL ?? LOOK_PARITY_DB_URL,
          TZ: "UTC",
          VARLOCK_ENV: process.env.VARLOCK_ENV ?? "test",
        },
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        url: baseURL,
      },
});
