---
status: accepted
---

# Two weights, and text roles as a closed vocabulary

ADR-0002 replaced the webfonts with four system stacks and noted that 600 renders from a 600 component where one exists and snaps to 700 elsewhere. #442 then measured what the stacks actually ship: Ubuntu has no 600, static Cantarell, Liberation Sans and Arial have only 400 and 700, and the serif stack has only 400 and 700. `label` (500) therefore renders as 400 on several of the faces we list, and `strong` (600) as 700 on others — the same role is two weights depending on the OS, in the one place a design system promises consistency. `font-synthesis-weight: none` (shipped with #213) stops faked bold; it does not stop substitution.

Two things changed.

**Only 400 and 700.** `fontWeights` is `regular` and `heading`. `label` and `strong` are gone, and every role that used them moved: nav items to `regular` (case and tracking already carry them), the current page, buttons, card titles, section links and the account label to `heading`. Hierarchy is carried by size, colour, case and tracking instead of by a weight half the faces cannot render.

**Text roles live in one closed vocabulary.** `src/styles/text-styles.css.ts` declares every role with vanilla-extract's `styleVariants` — one class per role, typed by its keys — and each role states its own face, size, weight, leading, tracking and case. Components compose a role and keep layout and colour. Before this, roughly thirty `*.css.ts` files assembled typography, and the same role was built several ways: the eyebrow on `/` was 500 and on `/about` 600, both at an untokenised `15`/`1.4`; six hand-written trackings and two literal sizes (`15`, `"11px"`) bypassed the scale.

`styleVariants` is the primitive vanilla-extract documents for "a collection of named style rules … useful for mapping component props to styles", and it is what makes the set closed: one class per key and no way to build a role ad hoc. The classes sit in the `recipes` layer, above `base` and below `utilities`, so an unlayered local style still wins a single property — which is how a container query re-sizes body copy from the scale without inventing a role. Tracking gained its own token scale (`tighter`, `tight`, `normal`, `wide`) because it is now the main lever, and the component roles that repeated across `/` and `/about` became components (`Eyebrow`, `PageHeader`, `SectionHeading`) rather than two copies of a class.

## Considered Options

- **Keep 500 and 600 and trim the stacks.** Loses Ubuntu, the Cantarell static builds, Liberation Sans, Arial and the Menlo/Consolas mono faces — the faces that make the PC and Linux fallbacks usable — to preserve two weights the primary faces render almost identically to 400/700 anyway.
- **Keep four weights and accept per-OS substitution.** This is what shipped, and it is the problem: the eyebrow is the same element at two optical weights on two OSes.
- **A recipe with a `variant` prop.** One class at a time, which cannot express the roles that compose (a card title that also needs the figure face), and it makes typography a fourth recipe alongside button, arrow and heart button.
- **A Sprinkles `textStyle` shorthand.** Adds properties to the vocabulary locked by #272 and regenerates the combination matrix for a value that is not a value — `textStyles.body` is a role, not a utility applied piecemeal.
- **Per-component CSS with tokenised values only.** Zero literals is cheaper to reach, but nothing then answers "what does a section heading look like", and the eyebrow's two weights stay two weights.

## Consequences

- Weight 500 and 600 no longer exist in the codebase; a component that reaches for them fails to type-check. This is how the change stays true rather than regressing one button at a time.
- `fontFamily`, `fontSize`, `fontWeight` and `lineHeight` left the Sprinkles matrix, so `sprinkles({ fontSize: "sm" })` no longer compiles and the #272 allowlist shrank to match. Without that, a utility could bypass a role one property at a time and the vocabulary would only be a convention.
- Weight, case and tracking then left the components too. `fontWeight` joins `letterSpacing`, `textTransform`, `fontStyle`, `fontVariantCaps` and `fontVariantNumeric` as role-only in `tests/unit/typography-contract.test.ts` — `vars.fontWeights.heading` in a component fails the same test as `700`, because a token that is only ever applied ad hoc is still ad hoc. The three places that held one became roles: the button composes `action` and re-sizes it from `fontSizes` per size (a prop, like a container query), and the two `[aria-current="page"]` bolds became `navItemCurrent` and `figureCurrent`. Sizes and leadings stay nameable from the scale outside `src/styles/`, since a fluid expression or a container query is geometry, not a type decision.
- The visible effect is a weight shift on nav items, buttons, card titles, section links and pagination — every place that asked for the middle weights. Intentional: it is the same shift on every OS, which is what the middle weights never gave us.
- `tests/unit/typography-contract.test.ts` pins the role list and fails on any typographic declaration outside `src/styles/` — a literal size or leading, a hand-written tracking, a face, a case, an italic. Adding a role means editing the vocabulary and the test, in that order. `DESIGN.md` carries the pointer and the bar, not a second table: a role list written out twice is a place to be wrong that nothing checks.
- A size a component's own container query needs at the same value as a role is exported from `src/styles/` (`HERO_SIZE`, `DETAIL_META_SIZE`, `CAPTION_LINE_HEIGHT_PX`) rather than repeated, and the test asserts each is a fluid expression.
- This refines ADR-0002's weight consequence rather than replacing the stacks decision. The stacks stand; only the weights requested from them changed.
