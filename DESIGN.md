# Design and CSS

Applies to anything that ships CSS or client-side browser behaviour: `src/styles/`, `src/app/**`, and the components under `src/components` and `src/features`. Product vocabulary lives in `GLOSSARY.md`; the reasoning behind the font stack is `docs/adr/0002-system-font-stacks.md`.

## Styling stack

- **vanilla-extract** runs through Turbopack auto mode. Compose `between` and `siteContainer` from `src/styles/layout.css.ts` with `sprinkles` from `src/styles/sprinkles.css.ts` in `*.css.ts`. The [approved vocabulary](https://github.com/fringe4life/3dmodels/issues/272) is locked by `tests/unit/sprinkles-contract.test.ts`.
- **Tokens over literals.** Use `vars` from `src/styles/theme.css.ts` for colours, spacing, sizes and shadows. Font stacks and easings live in `src/styles/typography-motion.ts`.
- **Recipes.** Keep only button (variant, size, density), arrow (direction, distance, size) and heart button (visual, guest). Use static styles for skeletons and local layouts. Inline variables are for runtime values such as skeleton colours, not layout.
- **Layers.** `src/app/index.css` owns the reset and layer order. Keep shared keyframes and global rules in `src/styles/global.css.ts`. Resolve conflicts through layers, not `!important`.
- **Local styles.** Keep selectors, container queries, corner shapes and scroll effects with their component. A container cannot query itself: put the condition on a child. Respect reduced motion and guard scroll effects with feature queries.

## Browser floor

The floor is **Baseline** as defined in `GLOSSARY.md`, pinned by `.browserslistrc`: Baseline Widely available (`baseline widely available with downstream`) minus iOS below 18.3. That iOS cut exists because native Popover ships from 17.5 but WebKit only fixed auto-popover light-dismiss on touch in 18.3 — API presence is not the same as working dismissal. At or below the floor, a capability works with no polyfill, no feature detect and no JS fallback.

Outside the floor, a capability is a **progressive enhancement** (also defined in `GLOSSARY.md`): it may make the page nicer, and it must never be what makes the page work. Do not add a polyfill or a JS fallback for one unless explicitly asked.

The repo-specific exceptions are short enough to list, and nothing else in this file tracks feature status:

- `@oddbird/css-anchor-positioning` stays while Anchor Positioning remains Limited availability, loaded conditionally from `src/instrumentation-client.ts`. Do not remove it or replace it with a JS positioning fallback.
- No Popover polyfill. Native popover covers the floor, iOS 18.3 included; reinstating `@oddbird/popover-polyfill` is a floor change, not a safety net — raise the floor instead.
- Scroll-driven animations (`animation-timeline`), `corner-shape` and `@container scroll-state(...)` are enhancement-only here — back-to-top visibility, the category rail edge fades, the listing chrome.

For per-feature status, check Baseline data or the `modern-web-guidance` skill. This file deliberately is not a compatibility matrix.
