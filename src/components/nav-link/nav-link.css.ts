import { style } from "@vanilla-extract/css";

import { sprinkles } from "../../styles/sprinkles.css";
import { textStyles } from "../../styles/text-styles.css";
import { vars } from "../../styles/theme.css";

const { colors, spacing, sizes } = vars;
/** Case and tracking carry the nav; the current page is the only bold one. */
export const item = textStyles.navItem;
/** The current page's label, a role of its own rather than a style on the link. */
export const current = textStyles.navItemCurrent;

export const link = style([
  sprinkles({ transitionDuration: "normal" }),
  {
    transitionProperty:
      "color, background-color, border-color, text-decoration-color",
    selectors: {
      "&[data-border-bottom]": {
        paddingBlock: spacing[2],
      },
      '&[aria-current="page"]': {
        borderColor: "currentColor",
        color: colors.brand,
      },
      "&:hover": { color: colors["brand.muted"] },
    },
    "@media": {
      "(min-width: 48rem)": {
        selectors: {
          '&[data-border-bottom][aria-current="page"]': {
            borderBlockEnd: "2px solid",
          },
          '&:not([data-border-bottom])[aria-current="page"]': {
            borderInlineStart: "2px solid",
            paddingInlineStart: spacing[3],
          },
        },
      },
    },
  },
]);

export const icon = style({
  blockSize: sizes[9],
  inlineSize: sizes[9],
  borderRadius: vars.radii.sm,
});
/**
 * A row carrying a figure: the label holds the start, the count the end.
 *
 * The inset at the inline end is load-bearing. A rail fades its last 5% while
 * it scrolls (`listing-layout.css`), and a flush-right figure lands inside that
 * fade — visible or not depending on the rail's exact width.
 */
export const counted = style([
  sprinkles({
    alignItems: "center",
    display: "flex",
    gap: 2,
    justifyContent: "space-between",
  }),
  { paddingInlineEnd: spacing[2] },
]);
/**
 * The row's figure. Stays muted on the current row — the brand label is the
 * signal there, and a second coloured element in one row reads as two states.
 */
export const count = style([
  textStyles.figureSmall,
  { color: colors["text.muted"] },
]);
// The skeleton replaces the link, so it cannot inherit the label's role: it
// takes the same one to reserve the same tracked width.
export const text = style([
  textStyles.navItem,
  sprinkles({ borderRadius: "sm" }),
  { blockSize: "1.25em", display: "inline-block", verticalAlign: "middle" },
]);
/** Sizes the skeleton to `ch` characters in the label's own tracking. */
export const measure = style({
  blockSize: 0,
  display: "block",
  visibility: "hidden",
  whiteSpace: "nowrap",
});
export const bottom = sprinkles({ paddingBlock: 2 });
