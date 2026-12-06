# Panda → VE migration surface inventory

Research for [#267](https://github.com/fringe4life/3dmodels/issues/267) (map [#263](https://github.com/fringe4life/3dmodels/issues/263)).

**Scope:** files + categories that must port to vanilla-extract contracts / Sprinkles / recipes. Not a rewrite plan.

**Sources:** `panda.config.ts`, `theme/*`, `@styled-system/*` imports under `src/`. Codegen outdir `styled-system/` is gitignored and was absent at inventory time — surface inferred from theme + source imports.

**Stack pins:** `@pandacss/*` 2.6.0; presets `preset-base`, `preset-panda`, `preset-typography()`; `preflight: true`; `hash`/`minify`/treeshake optimize on; include globs = `src/{components,app,features}/**/*.{ts,tsx,js,jsx}`.

---

## Size gist

~**90** `src` files touch styled-system (`css` 77 · `patterns` 41 · `tokens` 10 · `types` 2); **~208** `css()` calls; **4** `cva` recipes; **0** `@styled-system/jsx` / `styled()`. Theme: **8** files under `theme/` + config breakpoints/containers/utilities.

---

## Theme config (`panda.config.ts` + `theme/`)

| Category                        | File(s)                    | What must port                                                                                                                                                                                                                                                                             |
| ------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Primitive tokens (extend)       | `theme/tokens.ts`          | `blurs.2xs`; colors `orangeAccent`, `searchInput`; easings `glide`, `inDramatic`, `outDramatic`, `smoothInOut`, `soft`; fonts `display`/`mono`/`sans`/`serif` (ADR 0002); shadow `modelCardHover`; size `categoryWidthTablet`                                                              |
| Semantic tokens (replace scale) | `theme/semantic-tokens.ts` | colors: `bg.{muted,subtle,surface}`, `border.{DEFAULT,strong,subtle}`, `brand.{DEFAULT,hover,muted,ring,subtle}`, `error.{DEFAULT,bg,text}`, `like.{DEFAULT,hover,pending}`, `text.{inverse,muted,placeholder,primary,secondary}` — refs preset `gray.*` / `red.*` + custom `orangeAccent` |
| Custom patterns                 | `theme/patterns.ts`        | `between`, `hoverShadow` (tokenized shadow), `siteContainer` (`8xl` + gutters)                                                                                                                                                                                                             |
| Conditions                      | `theme/conditions.ts`      | `error`, `finePointerMotion`, `notFound`, `notSupportsHover`, `notSupportsLinear`, `notSupportsScroll`, `progress`, `scrollableStart`/`End`, `scrollerRail`, `supportsLinear`, `supportsScroll`                                                                                            |
| Keyframes (theme)               | `theme/keyframes.ts`       | `fade-in`/`fade-out`, `skeletonShimmer`, `slide-in`/`slide-out`, `slide-in-y`/`slide-out-y`                                                                                                                                                                                                |
| Position-try bags               | `theme/position-try.ts`    | `heartHintBottom`, `heartHintInlineStart`, `heartHintInlineEnd`                                                                                                                                                                                                                            |
| Utility                         | `theme/utilities.ts`       | `cornerShape` (`squircle` \| `bevel`) — used on model card/detail/most-liked                                                                                                                                                                                                               |
| Global CSS                      | `theme/global-styles.ts`   | `html` (sans + scroll-state container + scrollbar), heading→`display`, code→`mono`                                                                                                                                                                                                         |
| Breakpoints (extend)            | `panda.config.ts`          | custom: `xxs`, `xs`, `narrow`, `mobile`, `tablet` (+ preset `sm`/`md`/`lg`/…)                                                                                                                                                                                                              |
| Containers                      | `panda.config.ts`          | names: `models-grid`, `model-detail`, `navbar`, `about-story`, `about-layers`, `about-vision`, `most-liked`; sizes: `card-copy/split`, `detail-split`, `layers/story/vision-split`, `offline-indicator-{full,small}`                                                                       |
| Preset dependency               | config                     | Full `preset-panda` + `preset-base` scales still in play via style props (`gray.*`, spacing, radii, durations, …) and semantic refs — VE must either re-export used subset or keep CSS vars for those keys                                                                                 |
| Typography preset               | config                     | `@pandacss/preset-typography` enabled — confirm which prose helpers (if any) are live before dropping                                                                                                                                                                                      |

---

## Runtime API surface (`@styled-system/*`)

| Import                    | Files | Symbols / notes                                                                                                               |
| ------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------- |
| `@styled-system/css`      | 77    | `css` (~208 calls), `cx`, `cva` (4), `keyframes` (local), `viewTransition` (6 files), `positionTry` (1), `RecipeVariantProps` |
| `@styled-system/patterns` | 41    | See pattern table                                                                                                             |
| `@styled-system/tokens`   | 10    | `token()` — mostly skeletons (`colors.bg.muted`, `colors.gray.400/20`)                                                        |
| `@styled-system/types`    | 2     | `CssVarProperties` (`skeleton.tsx`, `heart-button-recipe.ts`)                                                                 |
| `@styled-system/jsx`      | 0     | **No** `styled` / JSX factory to port                                                                                         |

### Patterns used in `src` (import counts)

| Pattern          | Origin     | Import sites (approx) |
| ---------------- | ---------- | --------------------- |
| `grid`           | preset     | 13                    |
| `square`         | preset     | 12                    |
| `hstack`         | preset     | 11                    |
| `circle`         | preset     | 5                     |
| `visuallyHidden` | preset     | 5                     |
| `gridItem`       | preset     | 5                     |
| `cq`             | preset     | 5 (named containers)  |
| `siteContainer`  | **custom** | 3                     |
| `flex`           | preset     | 3                     |
| `between`        | **custom** | 3                     |
| `stack`          | preset     | 2                     |
| `center`         | preset     | 1                     |
| `hoverShadow`    | **custom** | 1                     |
| `wrap`           | preset     | 1                     |
| `bleed`          | preset     | 1                     |

---

## Recipes (`cva`) — VE recipe candidates

| Recipe                   | File                                                          | Consumers (order-of-magnitude)                                             |
| ------------------------ | ------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `buttonRecipe`           | `src/components/button-recipe.ts`                             | ~9 call sites (button, sort, pagination, heart, nav, not-found, back-link) |
| `arrowRecipe`            | `src/components/arrow-recipe.ts`                              | ~5 (section-link, pagination, back-link, home/about)                       |
| `heartButtonRecipe`      | `src/features/models/likes/components/heart-button-recipe.ts` | heart client (+ `positionTry` guest hint)                                  |
| `skeletonRecipe` (local) | `src/components/skeleton.tsx`                                 | shared skeleton; uses theme `skeletonShimmer` + `glide`                    |

No `sva` / `defineRecipe` theme recipes — all app-local `cva`.

---

## Local `keyframes()` / `viewTransition()` (not in `theme/`)

Must re-home as VE `keyframes` / view-transition styles:

- **keyframes:** `scroll-progress.tsx`, `navbar.tsx`, `browse-by-category.styles.ts` (gate*), `model-card.styles.ts`, `3d-models/layout.tsx`
- **viewTransition:** `pagination-page-slice.tsx`, `auth-card.tsx`, `categories-block-transition.tsx`, `search-input-transition.tsx`, `model-card.tsx`, `likes-count-transition.tsx`

---

## `css()` / style-module hotspots (largest style surfaces)

Prefer treating these as VE style modules / recipes rather than one-off Sprinkles:

- `src/features/categories/components/browse-by-category.styles.ts` (conditions + local keyframes)
- `src/app/about/about.styles.ts`, `src/app/page.tsx`
- `src/features/models/components/{model-card,model-detail,most-liked,models-grid}.styles.ts`
- `src/app/@footer/default.tsx`, `src/components/navbar/*`, form + pagination clusters

Inline `css({…})` is widespread outside `*.styles.ts` — count (~208) is the Sprinkles/ad-hoc budget, not a file list.

---

## Conditions heavily used in app CSS

Port as VE selectors / media / `@container` / `@supports`:

- `_finePointerMotion`, `_scrollerRail`, `_scrollableStart`/`_scrollableEnd` — category belt
- `_supportsScroll` / `_notSupportsScroll` — layout chrome, cards, scroll-progress
- `_supportsLinear` — easings fallback (`glide` / `smoothInOut`)
- `_notSupportsHover` — model-card progressive enhancement

---

## Explicit non-goals for this inventory

- Exact Sprinkles property whitelist (map #263 “not yet specified”)
- Dual-run / StyleX bake-off
- Extended shadcn redesign beyond current `theme/`
