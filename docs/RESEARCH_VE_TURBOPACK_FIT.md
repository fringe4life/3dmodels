# vanilla-extract + Turbopack + RSC fit (Sprinkles / recipes)

Research for [#265](https://github.com/fringe4life/3dmodels/issues/265) (map [#263](https://github.com/fringe4life/3dmodels/issues/263)).

**Short answer:** Fit is **yes for this Next line**, with one required knob: wrap `next.config` in `@vanilla-extract/next-plugin`’s `createVanillaExtractPlugin({ unstable_turbopack: { mode: 'auto' } })` (default Turbopack mode is **`off`**). Design-system enforcement maps cleanly to `createThemeContract` + `@vanilla-extract/sprinkles` + `@vanilla-extract/recipes`. CSS is build-time; Sprinkles/recipes only ship a tiny class-name lookup when called dynamically. **Hard gap vs Panda:** VE does not source-extract `css()` from arbitrary TSX — styles must live in `*.css.ts` (or a configured glob) and pass through the bundler plugin.

## Repo pins (verified)

| Item        | Value                                                                              | Source                                                  |
| ----------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Next        | `16.6.0-canary.1`                                                                  | `package.json` / `node_modules/next/package.json`       |
| Dev / build | `bun --bun next dev` / `next build` (Turbopack default on this Next line)          | `package.json` scripts                                  |
| Current CSS | Panda `@pandacss/*@2.6.0`, `prepare: panda build`, PostCSS `@pandacss/dev/postcss` | `package.json`, `postcss.config.cjs`, `panda.config.ts` |
| VE packages | **not installed**                                                                  | `package.json`                                          |

`next.config.ts` already sets many `experimental.turbopack*` flags and does **not** define `turbopack.rules` today — so the VE plugin’s auto rule injection should not collide unless we add overlapping globs later.

---

## Concrete setup (preserve enforcement, minimal CSS runtime)

### Packages

```bash
bun add -d \
  @vanilla-extract/next-plugin \
  @vanilla-extract/css \
  @vanilla-extract/sprinkles \
  @vanilla-extract/recipes
```

Optional only if runtime theme assignment is needed: `@vanilla-extract/dynamic` (`assignInlineVars`). Prefer static `createTheme` classes for this app (no webfonts / no runtime theme today).

Published next-plugin pin at research time: **`@vanilla-extract/next-plugin@2.5.2`** (pulls `@vanilla-extract/turbopack-plugin`). Docs: [Next.js integration](https://vanilla-extract.style/documentation/integrations/next/). Master package source peer: `next: ^16.0.0` ([`packages/next-plugin/package.json`](https://raw.githubusercontent.com/vanilla-extract-css/vanilla-extract/master/packages/next-plugin/package.json)).

### Next plugin + Turbopack flags (this Next line)

Official docs (Next ≥ 16; Turbopack experimental):

```ts
import { createVanillaExtractPlugin } from "@vanilla-extract/next-plugin";

const withVanillaExtract = createVanillaExtractPlugin({
  unstable_turbopack: {
    mode: "auto", // required: default is 'off' (webpack-only VE wiring)
    // optional override; default processes **/*.css.{js,cjs,mjs,jsx,ts,tsx}
    // glob: ['**/*.css.ts', '**/*.css.tsx'],
  },
  // identifiers: 'short' | 'debug' | custom — optional
});
```

Compose with the existing Varlock wrapper (outermost or innermost both work if each returns a config; keep VE outside so it can merge `turbopack.rules`):

```ts
export default withVanillaExtract(varlockNextConfigPlugin()(nextConfig));
```

**`unstable_turbopack.mode` semantics** (docs + [`packages/next-plugin/src/index.ts`](https://raw.githubusercontent.com/vanilla-extract-css/vanilla-extract/master/packages/next-plugin/src/index.ts) on master):

| Mode   | Behavior                                                                                     |
| ------ | -------------------------------------------------------------------------------------------- |
| `off`  | **Default.** Never configure Turbopack; webpack plugin path only.                            |
| `auto` | Enable Turbopack rules (on current plugin source, equivalent to `on` for supported Next 16). |
| `on`   | Force-enable Turbopack config.                                                               |

When enabled, the plugin registers:

- For each glob (default `**/*.css.{js,cjs,mjs,jsx,ts,tsx}`): loader `@vanilla-extract/turbopack-plugin` with `as: '*.js'`, options `{ nextEnv, outputCss, identifiers }`.
- Virtual CSS: `vanilla.virtual.css` → same turbopack plugin with `as: '*.css'`.

It **throws** if `turbopack.rules` already has an entry for the same glob — then set `mode: 'off'` and wire rules manually.

Version support note from official docs: **Only Next.js ≥ 16 is currently supported**; Webpack + Turbopack both supported, Turbopack experimental / API unstable.

Turbopack landed in next-plugin via [PR #1639](https://github.com/vanilla-extract-css/vanilla-extract/pull/1639) (released as next-plugin **v2.5.0+** per maintainer note on that PR). Evaluation uses `@vanilla-extract/compiler` + Turbopack’s webpack-compatible resolution. Known limitation from the PR description: **`next/font` / `next/image` get special static transforms; most other `next/*` modules will not work inside `.css.ts`**. This repo does not ship webfonts (`layout` comments: fonts are Panda tokens), so that is not a migration blocker here.

### Theme contract (token enforcement)

Use [`createThemeContract`](https://vanilla-extract.style/documentation/api/create-theme-contract/) + [`createTheme`](https://vanilla-extract.style/documentation/theming/) so alternate themes must implement the same typed shape (CSS variables). Contract file emits **no CSS**; theme files emit scoped var assignments. Map today’s `theme/tokens.ts` + `theme/semantic-tokens.ts` into the contract shape; apply the default theme class on the root layout (same place Panda token layers apply today).

### Sprinkles (typed utility surface)

[`@vanilla-extract/sprinkles`](https://vanilla-extract.style/documentation/packages/sprinkles/): `defineProperties` + `createSprinkles` over contract vars / finite value maps. Official description: **zero-runtime atomic CSS** — all utility CSS generated at build time.

- **Prefer** calling `sprinkles({...})` **inside `.css.ts`** and exporting the resulting class string → **no Sprinkles JS in the component bundle**.
- Runtime `sprinkles({...})` in components is allowed; the runtime **only looks up pre-built class names** (not CSS injection). Use for genuine dynamic props; keep recipes/static styles for the common path.

Export `type Sprinkles = Parameters<typeof sprinkles>[0]` for prop typing (today’s token/recipe strength).

### Recipes (variant enforcement)

[`@vanilla-extract/recipes`](https://vanilla-extract.style/documentation/packages/recipes/): `recipe({ base, variants, compoundVariants, defaultVariants })`. Official docs: **all styles generated at build time**; optional package on the function-serialization API. Recipes can take Sprinkles results in `base` / variant slots. Map today’s four Panda `cva` recipes (`buttonRecipe`, `arrowRecipe`, `heartButtonRecipe`, skeleton `cva`) 1:1. `RecipeVariants<typeof recipe>` replaces `RecipeVariantProps`.

### RSC / App Router

After the plugin runs, `.css.ts` modules compile to **static class-name strings + CSS imports** (theming docs show compiled JS exporting `vars` as `var(--…)` strings and theme classes as strings). That is valid in **Server Components** and Client Components: no style engine, no `use client` requirement for style modules themselves. Avoid `@vanilla-extract/dynamic` in RSC unless you intentionally set inline CSS variables at render time.

---

## Hard blockers vs Panda source-transforms

| Dimension            | Panda (this repo)                                                                                                                                                                                        | vanilla-extract                                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| How styles are found | CLI/PostCSS **codegen + extract**: scans `include` globs for `css` / `cva` / patterns in **any** TSX ([Why Panda](https://panda-css.com/docs/overview/why-panda))                                        | Bundler evaluates **`*.css.ts`** (or configured glob) via Next plugin                                                |
| Optional transform   | Bundler `transform: true` can replace `css()` calls with string literals in the client bundle (Panda docs); without it, small join runtime remains on client; **RSC already runs `css()` on the server** | No equivalent “leave `css()` in TSX” path — authoring must move into `.css.ts` / recipes / Sprinkles                 |
| Turbopack coupling   | None for core path: `panda build` + PostCSS; works with stock Turbopack                                                                                                                                  | **Requires** experimental `unstable_turbopack` enablement or styles never compile under `next dev`/`build` Turbopack |
| Design tokens        | `defineTokens` / semantic tokens → CSS vars in `styled-system`                                                                                                                                           | `createThemeContract` + `createTheme` → CSS vars (typed contract)                                                    |
| Utilities            | Atomic utilities from extract + patterns                                                                                                                                                                 | Sprinkles property maps (finite, typed)                                                                              |
| Variants             | `cva` / recipes                                                                                                                                                                                          | `@vanilla-extract/recipes`                                                                                           |
| CSS runtime          | No browser style engine; optional tiny class join                                                                                                                                                        | No CSS injection; optional tiny Sprinkles/recipe class lookup                                                        |

**Hard blockers for a drop-in keep-Panda-DX migrate:**

1. **No TSX source extraction.** ~208 `css()` call sites and pattern imports must become `.css.ts` exports, Sprinkles, or recipes. That is a migration cost, not a Turbopack/RSC impossibility.
2. **Must opt into experimental Turbopack plugin config** (`mode` defaults to `off`). Unstable API risk on canary Next.
3. **`turbopack.rules` glob conflicts** throw if we later define overlapping rules ourselves.
4. **Limited `next/*` inside `.css.ts`** (PR #1639) — low impact here (no `next/font` in styles).

**Not blockers:** RSC, theme contracts, Sprinkles, recipes, zero CSS-injection runtime, Next `16.6.0-canary.1` version floor (plugin supports Next ≥ 16).

---

## Recommended target shape for this app

1. `@vanilla-extract/next-plugin` with `unstable_turbopack: { mode: 'auto' }`, composed around current `varlockNextConfigPlugin()`.
2. `theme/contract.css.ts` (`createThemeContract`) + default theme `.css.ts` (`createTheme`).
3. `sprinkles.css.ts` bound to contract tokens / breakpoints / conditions (port of utilities worth keeping; patterns become Sprinkles shorthands or dedicated style modules).
4. One `*.css.ts` recipe per current `cva`.
5. Prefer **static** Sprinkles/recipe composition in `.css.ts`; runtime Sprinkles only where props are dynamic.
6. Drop Panda `prepare`/`postcss` only on the migration branch after cutover — no production dual-run (map #263).

---

## Sources

- [vanilla-extract Next.js docs](https://vanilla-extract.style/documentation/integrations/next/) — plugin setup, version support, `unstable_turbopack`
- [next-plugin source (`index.ts`)](https://raw.githubusercontent.com/vanilla-extract-css/vanilla-extract/master/packages/next-plugin/src/index.ts) — mode defaults, rule registration, conflict throw
- [next-plugin `package.json` (master)](https://raw.githubusercontent.com/vanilla-extract-css/vanilla-extract/master/packages/next-plugin/package.json) — peer `next: ^16.0.0`, turbopack-plugin dep
- [npm `@vanilla-extract/next-plugin@2.5.2`](https://www.npmjs.com/package/@vanilla-extract/next-plugin)
- [PR #1639 turbopack support](https://github.com/vanilla-extract-css/vanilla-extract/pull/1639) — compiler evaluation, `next/font`/`next/image` notes, v2.5.0 release
- [Sprinkles docs](https://vanilla-extract.style/documentation/packages/sprinkles/) — zero-runtime atomic CSS; build-time vs runtime lookup
- [Recipes docs](https://vanilla-extract.style/documentation/packages/recipes/) — build-time styles; Sprinkles composition
- [Theming / `createThemeContract`](https://vanilla-extract.style/documentation/theming/) / [API](https://vanilla-extract.style/documentation/api/create-theme-contract/)
- [Why Panda](https://panda-css.com/docs/overview/why-panda) — codegen + extract + optional source transforms
- This repo: `package.json`, `next.config.ts`, `panda.config.ts`, `postcss.config.cjs`, `docs/RESEARCH_PANDA_THEME_INVENTORY.md` (surface sizes)
