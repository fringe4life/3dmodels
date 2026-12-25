# Design and CSS

Applies to anything that ships CSS or client-side browser behaviour. Pointers only: each names the case that sends you there.

## Styling

- **vanilla-extract**: tokens in `src/styles/theme.css.ts`; the reset and the layer order in `src/app/index.css`.
- **Layout vocabulary**: `sprinkles` from `src/styles/sprinkles.css.ts`, plus `between` and `siteContainer` from `src/styles/layout.css.ts` for page geometry.
- **A new utility is a decision.** `tests/unit/sprinkles-contract.test.ts` holds the approved property and breakpoint list; read it before adding a property.
- **Recipes stay at three**: button, arrow, heart button. Anything else is a static style beside its component, which is also where selectors, container queries, corner shapes and scroll effects belong. A container cannot query itself: put the condition on a child.

## Typography

`src/styles/text-styles.css.ts` is the whole of it: one complete role per look — face, size, weight, leading, tracking, case — composed beside a component's layout and colour.

**Adding a role is a decision, and a rare one.** `tests/unit/typography-contract.test.ts` is the gate: it fails on any typographic declaration outside `src/styles/`, so a look that seems missing is usually a role already in the file. Weights are 400 and 700 only, and the reason is ADR 0012.

## Browser floor

Baseline Widely available, minus iOS below 18.3, pinned with its reason in `.browserslistrc`. Below the floor a capability works with no polyfill, detect or fallback. Above it, a capability is polish that may never be load-bearing, and a polyfill covers one named gap and is removed when the floor closes it — the only one lives in `src/instrumentation-client.ts`, with its own reason.

For per-feature status read Baseline data; this file is not a compatibility matrix.
