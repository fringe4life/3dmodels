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
 * Look-parity routes from the visual regression decision (issue #274).
 *
 * Every static path plus one route of each dynamic template, logged out, with
 * no `cursor`/`query` params. This is deliberately not the Lighthouse set
 * (`scripts/perf/lighthouse/routes.mjs`) — that one stays locked for perf.
 */
export const LOOK_PARITY_ROUTES: readonly LookParityRoute[] = [
  {
    name: "home",
    path: "/",
    readySelector: 'section[aria-labelledby="most-liked-heading"] li',
    surface: "marketing home",
  },
  {
    name: "about",
    path: "/about",
    readySelector: "main h1",
    surface: "about",
  },
  {
    name: "signin",
    path: "/signin",
    readySelector: "main form",
    surface: "sign in",
  },
  {
    name: "signup",
    path: "/signup",
    readySelector: "main form",
    surface: "sign up",
  },
  {
    name: "listing",
    path: "/3d-models",
    readySelector: "main article",
    surface: "default listing",
  },
  {
    name: "model-detail",
    path: "/3d-models/abstract-sculpture",
    readySelector: "main h1",
    surface: "model detail",
  },
  {
    name: "category",
    path: "/3d-models/categories/art",
    readySelector: "main article",
    surface: "category listing",
  },
];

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
