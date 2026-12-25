import type { StyleRule } from "@vanilla-extract/css";
import { styleVariants } from "@vanilla-extract/css";

import { vars } from "./theme.css";

const { fonts, fontSizes, fontWeights, letterSpacings, lineHeights } = vars;

/**
 * The closed typography vocabulary (#443).
 *
 * Every text role on the site is one key here, and every key is complete:
 * face, size, weight, leading, tracking and case. A component composing a key
 * owns layout and colour only. Adding, renaming or retiring a key is a decision
 * taken here and in the contract test, not a detail of the component that
 * needed it — and a rare one: the roles below cover the site.
 *
 * `styleVariants` is vanilla-extract's own primitive for a fixed set of named
 * styles, and it is what makes the vocabulary closed: one class per key, typed
 * by its keys. Compose a key with local styles through `style([...])`.
 *
 * The classes sit in the `recipes` layer (`src/app/index.css` order:
 * reset, base, tokens, recipes, utilities) so an unlayered local style can still
 * override a single property — that is how a container query re-sizes body copy
 * without leaving the token scale, and it is the only way left: `sprinkles`
 * carries no typography property, so a utility cannot apply a role piecemeal.
 *
 * `tests/unit/typography-contract.test.ts` pins this key list and fails on
 * typographic declarations outside `src/styles/`.
 */
const textStyle = (rule: StyleRule): StyleRule => ({
  "@layer": { recipes: rule },
});

/** Viewport breakpoints the type ladder steps at. */
export const mobile = "(width < 35rem)";
export const tablet = "(35rem <= width < 62.5rem)";
export const tabletDown = "(width < 62.5rem)";
const narrow = "(width < 22.5rem)";

/** The widest marketing hero size; About's split hero steps up to it. */
export const HERO_SIZE = "clamp(3rem, 5.3vw, 4.25rem)";

/** One plate per caption line in the category gate; the belt keyframes use it. */
export const CAPTION_LINE_HEIGHT_PX = 24;

/** The model detail's footer scale, shared with its `date` role. */
export const DETAIL_META_SIZE = "clamp(0.7rem, 2.25cqi, 0.875rem)";

const display = {
  fontFamily: fonts.display,
  fontWeight: fontWeights.heading,
} as const;

const sans = {
  fontFamily: fonts.sans,
  fontWeight: fontWeights.regular,
} as const;

export const textStyles = styleVariants({
  // Display tier — headings, one role per place a heading appears.
  /** The h1 of a marketing page, across the full measure. */
  hero: textStyle({
    ...display,
    fontSize: HERO_SIZE,
    letterSpacing: letterSpacings.tighter,
    lineHeight: lineHeights.hero,
    textWrap: "balance",
    "@media": {
      [tabletDown]: { fontSize: "clamp(2.75rem, 7vw, 3.375rem)" },
      [mobile]: {
        fontSize: "clamp(2.1875rem, 10vw, 2.5rem)",
        textWrap: "pretty",
      },
      [narrow]: { fontSize: "2.125rem" },
    },
  }),
  /** The h1 of a marketing page in a two-column hero, beside its prose. */
  heroSplit: textStyle({
    ...display,
    fontSize: "clamp(2.5rem, 6.4vw, 3.375rem)",
    letterSpacing: letterSpacings.tighter,
    lineHeight: lineHeights.hero,
    textWrap: "balance",
    "@media": { [mobile]: { fontSize: "clamp(2.0625rem, 9.2vw, 2.3125rem)" } },
  }),
  /**
   * The one title at the top of a surface: a listing header, an auth card, the
   * heading of a full-screen state. Callers step its size with `fontSizes` where
   * the surrounding layout asks for it.
   */
  pageTitle: textStyle({
    ...display,
    fontSize: fontSizes.xl,
    letterSpacing: letterSpacings.tight,
    lineHeight: lineHeights.tight,
  }),
  /** A section heading inside a page, siblings to the rows it introduces. */
  sectionHeading: textStyle({
    ...display,
    fontSize: fontSizes["2xl"],
    letterSpacing: letterSpacings.tight,
    lineHeight: lineHeights.heading,
    textWrap: "balance",
  }),
  /** A title inside a card or a category plate; the container sets the size. */
  cardTitle: textStyle({
    ...display,
    fontSize: fontSizes.md,
    letterSpacing: letterSpacings.tight,
    lineHeight: lineHeights.tight,
  }),
  /** An h3 inside the About layers grid, where the ladder steps per column. */
  pillarTitle: textStyle({
    ...display,
    fontSize: "1.3125rem",
    letterSpacing: letterSpacings.tight,
    lineHeight: lineHeights.heading,
  }),

  // Text tier — reading copy and the labels that sit above it.
  /**
   * The sentence above a hero title, and the only bold one: `sans` is 400, so a
   * label at the middle weights would read as body copy on half the stacks.
   */
  eyebrow: textStyle({
    ...sans,
    fontSize: "0.9375rem",
    fontWeight: fontWeights.heading,
    letterSpacing: letterSpacings.normal,
    lineHeight: lineHeights.ui,
    "@media": { [mobile]: { fontSize: fontSizes.sm } },
  }),
  /** The paragraph that introduces a hero, under its own measure. */
  lede: textStyle({
    ...sans,
    fontSize: fontSizes.lg,
    lineHeight: lineHeights.prose,
    letterSpacing: letterSpacings.normal,
    "@media": {
      [tablet]: { fontSize: fontSizes.md, lineHeight: lineHeights.ui },
      [mobile]: { fontSize: "0.9375rem", lineHeight: lineHeights.ui },
    },
  }),
  /** Body copy that runs past a single line. */
  body: textStyle({
    ...sans,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.prose,
    letterSpacing: letterSpacings.normal,
  }),
  /** The description under a card title, clamped to two lines. */
  bodySmall: textStyle({
    ...sans,
    fontSize: "0.8125rem",
    lineHeight: lineHeights.ui,
    letterSpacing: letterSpacings.normal,
  }),
  /** One supporting line: a footer link, a suggestion, an account label. */
  meta: textStyle({
    ...sans,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacings.normal,
  }),
  /** The right-aligned note an empty listing shows. */
  note: textStyle({
    ...sans,
    fontSize: fontSizes.sm,
    fontStyle: "italic",
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacings.normal,
  }),

  // Controls — the things you press, and the labels on them.
  /**
   * A CTA, a section link, a menu row or a button label: the one emphasised
   * word in its row. A control whose size is a prop re-sizes this role from the
   * scale; the face, weight and tracking below stay its own.
   */
  action: textStyle({
    ...sans,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.heading,
    lineHeight: lineHeights.ui,
    letterSpacing: letterSpacings.normal,
  }),
  /** A top-level nav item: case and tracking carry it, not weight. */
  navItem: textStyle({
    ...sans,
    fontSize: fontSizes.sm,
    letterSpacing: letterSpacings.wide,
    lineHeight: lineHeights.normal,
    textTransform: "uppercase",
  }),
  /** The current nav item: the one label in the row that also carries bold. */
  navItemCurrent: textStyle({
    ...sans,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.heading,
    letterSpacing: letterSpacings.wide,
    lineHeight: lineHeights.normal,
    textTransform: "uppercase",
  }),
  /** A form label above its input. */
  fieldLabel: textStyle({
    ...sans,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.heading,
    letterSpacing: letterSpacings.wide,
    lineHeight: lineHeights.normal,
  }),
  /** An uppercase label introducing a group, such as a popover header. */
  overline: textStyle({
    ...sans,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.heading,
    letterSpacing: letterSpacings.wide,
    lineHeight: lineHeights.normal,
    textTransform: "uppercase",
  }),

  // Figures — counts, limits and dates, which align on the digit.
  /** A figure that sits in running UI: a page limit, a like count. */
  figure: textStyle({
    fontFamily: fonts.mono,
    letterSpacing: letterSpacings.normal,
    fontSize: fontSizes.sm,
    fontVariantNumeric: "tabular-nums",
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.normal,
  }),
  /** The selected figure in a set, such as the current page-size option. */
  figureCurrent: textStyle({
    fontFamily: fonts.mono,
    letterSpacing: letterSpacings.normal,
    fontSize: fontSizes.sm,
    fontVariantNumeric: "tabular-nums",
    fontWeight: fontWeights.heading,
    lineHeight: lineHeights.normal,
  }),
  /** The smallest figure, riding on a category plate or a pause control. */
  figureSmall: textStyle({
    fontFamily: fonts.mono,
    letterSpacing: letterSpacings.normal,
    fontSize: "0.6875rem",
    fontVariantNumeric: "tabular-nums",
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.ui,
  }),
  /** A figure that must hold exactly one caption line height. */
  figureCaption: textStyle({
    fontFamily: fonts.mono,
    letterSpacing: letterSpacings.normal,
    fontSize: fontSizes.xs,
    fontVariantNumeric: "tabular-nums",
    fontWeight: fontWeights.regular,
    lineHeight: `${CAPTION_LINE_HEIGHT_PX}px`,
  }),
  /** A provenance date; the serif face separates it from the controls beside it. */
  date: textStyle({
    fontFamily: fonts.serif,
    letterSpacing: letterSpacings.normal,
    fontSize: DETAIL_META_SIZE,
    fontVariantNumeric: "tabular-nums",
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.normal,
  }),
});
