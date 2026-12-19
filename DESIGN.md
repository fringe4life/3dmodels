# Design and CSS

Applies to anything that ships CSS or client-side browser behaviour: `theme/`, `src/app/**`, and the components under `src/components` and `src/features`. Product vocabulary lives in `GLOSSARY.md`; the reasoning behind the font stack is `docs/adr/0002-system-font-stacks.md`.

## Styling stack

- **Migration branch.** The shell uses vanilla-extract through Turbopack auto mode. Compose `between`, `siteContainer` and the closed Sprinkles API in `*.css.ts`; keep bespoke layouts, selectors and feature queries local. `tests/unit/sprinkles-contract.test.ts` locks the [approved vocabulary](https://github.com/fringe4life/3dmodels/issues/272). `src/app/index.css` owns the reset and layer order for both systems; leave Panda preflight off.
- **Panda CSS.** Unported views still use the `define*` blocks under `theme/`. Generated `styled-system/` is gitignored, so run `bun install` (or `bunx panda build`) before its imports resolve; import through the `@styled-system/*` alias.
- **Tokens over literals.** Colours, easings, fonts, sizes and shadows live in `theme/tokens.ts` and `theme/semantic-tokens.ts`. A raw hex or an off-scale spacing value inside a component is a defect — add a token instead.
- **Animation.** Shared keyframes belong in `src/styles/global.css.ts`. Scroll-driven and view-timeline animations stay local to their component. Panda scroll-state queries and motion conditions live in `theme/conditions.ts`.
- **Layers.** The `@layer` order is declared in `src/app/index.css`. When two rules fight, settle it through layer order and the conditions in `theme/conditions.ts` rather than through specificity hacks or `!important`.
- **Radii and corners.** Non-standard corner shapes go through the `cornerShape` utility in `theme/utilities.ts`, so a `corner-shape` fallback stays in one place.

## Panda config

`panda.config.ts` holds the assembly and the compiler switches; read them there rather than from a copy here. Three consequences matter when you debug styles:

- Names are hashed, so a class or CSS variable read from DevTools will not match the source spelling. Search for the `css()` call, not the hashed string.
- Unused Panda tokens and keyframes are optimized out. Shared vanilla-extract keyframes retain their global names for unported consumers.
- A change under `theme/` or to `panda.config.ts` is **not** picked up by a running dev server: the postcss driver keeps evaluating a stale bundled config, so new tokens never appear and a page can throw from code that was already deleted. Run `bunx panda build`, delete `.next`, then restart. A value that has to resolve at bundle time stays a plain literal — a helper module under `theme/` that builds it is what breaks the reload.

## Panda behaviour that bites

Four that fail silently, with no error to catch:

- **Container conditions are min-width.** `@<containerName>/<sizeKey>` compiles to `@container <name> (min-inline-size: …)` — the wide state. A threshold named for a stacked layout applies that stack at desktop widths.
- **A container cannot query itself.** An element that sets `containerType` needs a wrapper for the container and a child carrying the grid that uses the condition.
- **Off-scale spacing becomes raw px, not a token.** A number missing from the preset scale is emitted as a pixel value and no token is created. Use an exact token, or a length string (`"4.75rem"`) when the value is deliberately bespoke.
- **Atomic classes tie on specificity.** A base class and a conditional class that set the same property are both `(0,1,0)`, so whichever rule the generated sheet places later wins; a `@media (prefers-reduced-motion: reduce)` block inside the same `css()` call therefore does not reliably switch off a `_finePointer` animation. Make the non-default branch absent instead (`finePointerMotion` in `theme/conditions.ts`), or raise specificity with a parent plus descendant selector. Never rely on source order, and never reach for `!important`.

## Browser floor

The floor is **Baseline** as defined in `GLOSSARY.md`, pinned by `.browserslistrc`: Baseline Widely available (`baseline widely available with downstream`) minus iOS below 18.3. That iOS cut exists because native Popover ships from 17.5 but WebKit only fixed auto-popover light-dismiss on touch in 18.3 — API presence is not the same as working dismissal. At or below the floor, a capability works with no polyfill, no feature detect and no JS fallback.

Outside the floor, a capability is a **progressive enhancement** (also defined in `GLOSSARY.md`): it may make the page nicer, and it must never be what makes the page work. Do not add a polyfill or a JS fallback for one unless explicitly asked.

The repo-specific exceptions are short enough to list, and nothing else in this file tracks feature status:

- `@oddbird/css-anchor-positioning` stays while Anchor Positioning remains Limited availability, loaded conditionally from `src/instrumentation-client.ts`. Do not remove it or replace it with a JS positioning fallback.
- No Popover polyfill. Native popover covers the floor, iOS 18.3 included; reinstating `@oddbird/popover-polyfill` is a floor change, not a safety net — raise the floor instead.
- Scroll-driven animations (`animation-timeline`), `corner-shape` and `@container scroll-state(...)` are enhancement-only here — back-to-top visibility, the category rail edge fades, the listing chrome.

For per-feature status, check Baseline data or the `modern-web-guidance` skill. This file deliberately is not a compatibility matrix.

## Panda MCP

Use the project `panda` MCP (`@pandacss/mcp`, versioned with `@pandacss/dev`) for tokens, semantic tokens, recipes, patterns, conditions, config and usage lookups. Do not guess a token or recipe name from memory and do not guess from Panda defaults: this repo's names come from `theme/*`.

## Where things live

| Concern                                                 | File                                                         |
| ------------------------------------------------------- | ------------------------------------------------------------ |
| Colours, easings, fonts, sizes, shadows                 | `theme/tokens.ts`                                            |
| Semantic roles (`bg`, `fg`, `border`, …)                | `theme/semantic-tokens.ts`                                   |
| Conditions (`finePointerMotion`, scroll-state, data-* ) | `theme/conditions.ts`                                        |
| Patterns (`between`, `hoverShadow`, `siteContainer`)    | `theme/patterns.ts`                                          |
| Typed theme and shared font stacks / easings            | `src/styles/theme.css.ts`, `src/styles/typography-motion.ts` |
| Global styles, shared keyframes and `@layer` order      | `src/styles/global.css.ts`, `src/app/index.css`              |
| Anchor-position fallbacks                               | `theme/position-try.ts`                                      |
