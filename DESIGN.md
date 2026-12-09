# Design and CSS

Applies to anything that ships CSS or client-side browser behaviour: `theme/`, `src/app/**`, and the components under `src/components` and `src/features`. Product vocabulary lives in `GLOSSARY.md`; the reasoning behind the font stack is `docs/adr/0002-system-font-stacks.md`.

## Styling stack

- **Panda CSS.** `panda.config.ts` stays thin. Tokens, semantic tokens, conditions, patterns, utilities, global styles, keyframes and position-try fallbacks are `define*` blocks under `theme/`. Generated `styled-system/` is gitignored, so run `bun install` (or `bunx panda build`) before its imports resolve; import through the `@styled-system/*` alias.
- **Tokens over literals.** Colours, easings, fonts, sizes and shadows live in `theme/tokens.ts` and `theme/semantic-tokens.ts`. A raw hex or an off-scale spacing value inside a component is a defect — add a token instead.
- **Animation.** Shared keyframes belong in `theme/keyframes.ts`. Scroll-driven and view-timeline animations stay local to their component via `keyframes()` from `@styled-system/css`. Scroll-state queries and the motion conditions live in `theme/conditions.ts`.
- **Layers.** The `@layer` order is declared in `src/app/index.css`. When two rules fight, settle it through layer order and the conditions in `theme/conditions.ts` rather than through specificity hacks or `!important`.
- **Radii and corners.** Non-standard corner shapes go through the `cornerShape` utility in `theme/utilities.ts`, so a `corner-shape` fallback stays in one place.

## Panda config

`panda.config.ts` holds the assembly and the compiler switches; read them there rather than from a copy here. Two consequences matter when you debug styles:

- Names are hashed, so a class or CSS variable read from DevTools will not match the source spelling. Search for the `css()` call, not the hashed string.
- Unused tokens and keyframes are optimized out, so a keyframe only survives if something references it. A one-off scroll or view-timeline animation belongs in a local `keyframes()` call; a shared one belongs in `theme/keyframes.ts`.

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

| Concern                                                 | File                                          |
| ------------------------------------------------------- | --------------------------------------------- |
| Colours, easings, fonts, sizes, shadows                 | `theme/tokens.ts`                             |
| Semantic roles (`bg`, `fg`, `border`, …)                | `theme/semantic-tokens.ts`                    |
| Conditions (`finePointerMotion`, scroll-state, data-* ) | `theme/conditions.ts`                         |
| Patterns (`between`, `hoverShadow`, `siteContainer`)    | `theme/patterns.ts`                           |
| Shared keyframes                                        | `theme/keyframes.ts`                          |
| Global styles and `@layer` order                        | `theme/global-styles.ts`, `src/app/index.css` |
| Anchor-position fallbacks                               | `theme/position-try.ts`                       |
