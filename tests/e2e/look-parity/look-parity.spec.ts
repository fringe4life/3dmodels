import { expect, test } from "@playwright/test";
import { contentImageMask, LOOK_PARITY_ROUTES, STILL_STYLES } from "./routes";

/**
 * Look-parity screenshots for the Panda -> vanilla-extract port (issue #276).
 *
 * Each route runs once per viewport project (mobile 390×844, tablet 768×1024,
 * desktop 1280×800), so one run yields 21 goldens. Goldens only mean anything
 * inside the pinned Playwright image from `.github/workflows/look-parity.yml`:
 * system font stacks resolve per OS (ADR 0002), so a local Fedora/mac capture
 * is not a baseline and must never be committed.
 */
for (const route of LOOK_PARITY_ROUTES) {
  test(`${route.surface} ${route.path} matches the baseline`, async ({
    page,
  }) => {
    await page.goto(route.path, { waitUntil: "domcontentloaded" });
    // Streaming slots (most liked, listing, hearts) settle before networkidle.
    await page.waitForLoadState("networkidle");
    await expect(page.locator(route.readySelector).first()).toBeVisible();

    await page.addStyleTag({ content: STILL_STYLES });

    await expect(page).toHaveScreenshot(`${route.name}.png`, {
      fullPage: true,
      mask: contentImageMask(page),
    });
  });
}
