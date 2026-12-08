function isAnchorPositioningSupported(): boolean {
  return "anchorName" in document.documentElement.style;
}

/**
 * Dynamic `import()` keeps the Oddbird anchor polyfill out of the main client
 * graph. Fire-and-forget: may finish after hydration — acceptable when native
 * support covers most traffic and late apply is OK for the remaining browsers.
 *
 * Popover is native and dismissible on the project floor — Baseline Widely
 * available, with iOS floored separately at 18.3 because WebKit only fixed
 * auto-popover light-dismiss on touch there. Anchor positioning is still
 * Limited, so that polyfill stays.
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
