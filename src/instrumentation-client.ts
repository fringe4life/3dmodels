function isAnchorPositioningSupported(): boolean {
  return "anchorName" in document.documentElement.style;
}

/**
 * Dynamic `import()` keeps the Oddbird anchor polyfill out of the main client
 * graph. Fire-and-forget: may finish after hydration — acceptable when native
 * support covers most traffic and late apply is OK for the remaining browsers.
 *
 * Popover is native on the project browserslist floor (Baseline Widely
 * available → Safari/iOS ≥ 17.5). Anchor positioning is still Limited, so the
 * polyfill stays.
 */
async function applyPolyfills(): Promise<void> {
  if (!isAnchorPositioningSupported()) {
    const { default: polyfill } = await import(
      "@oddbird/css-anchor-positioning/fn"
    );
    await polyfill();
  }
}

applyPolyfills().catch(() => {
  // Polyfill failure should not block the app.
});
