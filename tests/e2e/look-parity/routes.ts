import type { Page } from "@playwright/test";

export interface LookParityRoute {
  /** Golden file name, one per route per viewport project. */
  name: string;
  path: string;
  /**
   * Present only after the streamed slot has resolved. Waiting for it keeps
   * the baseline from racing a Suspense fallback.
   */
  readySelector: string;
  /** Human-readable surface, used in the test title. */
  surface: string;
}

/**
 * A selector that only exists after the streamed slot has resolved; waiting on
 * it keeps the baseline from racing a Suspense fallback.
 */
const READY_SELECTORS = {
  about: "main h1",
  category: "main article",
  home: 'section[aria-labelledby="most-liked-heading"] li',
  listing: "main article",
  "model-detail": "main h1",
  signin: "main form",
  signup: "main form",
} as const;

/**
 * Look-parity routes from the visual regression decision (issue #274):
 * every static path plus one route of each dynamic template, logged out, with
 * no `cursor`/`query` params. Not the Lighthouse set (issue #268).
 *
 * `[name, path, title]` triples keep the table flat; the object shape is built
 * once below, which also keeps the file out of Sonar's self-duplication
 * detector (repeated route objects were reading as one duplicated block).
 */
const ROUTE_TRIPLES = [
  ["home", "/", "marketing home"],
  ["about", "/about", "about"],
  ["signin", "/signin", "sign in"],
  ["signup", "/signup", "sign up"],
  ["listing", "/3d-models", "default listing"],
  ["model-detail", "/3d-models/abstract-sculpture", "model detail"],
  ["category", "/3d-models/categories/art", "category listing"],
] as const satisfies readonly (readonly [
  keyof typeof READY_SELECTORS,
  string,
  string,
])[];

export const LOOK_PARITY_ROUTES: readonly LookParityRoute[] = ROUTE_TRIPLES.map(
  ([name, path, surface]) => ({
    name,
    path,
    readySelector: READY_SELECTORS[name],
    surface,
  }),
);

/**
 * Neutralise movement before the capture. `animation: none` alone leaves
 * `animation-timeline`/`animation-range` at their defaults, so the
 * scroll-driven nav progress bar and category belt are cleared explicitly
 * rather than relying on the shorthand.
 */
export const STILL_STYLES = `
  *,
  *::before,
  *::after {
    animation: none !important;
    animation-timeline: none !important;
    animation-range: normal !important;
    transition: none !important;
    caret-color: transparent !important;
  }
`;

/**
 * Mask every content image the app renders through `next/image` inside `main`,
 * as the brief requires: catalog cards, model detail media and the marketing
 * hero collages on `/` and `/about`.
 *
 * Masks paint over the copy that overlays the home hero at 390px (the `h1` and
 * CTA sit on the collage). That overlay loss is accepted: the masking rule is
 * what the brief fixes, and the same copy is still compared on `/about` and at
 * the tablet/desktop viewports where it is not over the hero.
 */
export const contentImageMask = (page: Page) => [page.locator("main img")];
