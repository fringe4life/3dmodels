import { style } from "@vanilla-extract/css";

import { sprinkles } from "../../styles/sprinkles.css";
import { vars } from "../../styles/theme.css";

const { colors, spacing, sizes } = vars;
export const item = style({
  fontSize: vars.fontSizes.sm,
  fontWeight: vars.fontWeights.medium,
  letterSpacing: "0.025em",
  textTransform: "uppercase",
});

export const link = style([
  sprinkles({ fontSize: "sm", transitionDuration: "normal" }),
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
        fontWeight: vars.fontWeights.semibold,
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
export const text = style([
  sprinkles({ fontSize: "sm", fontWeight: "medium", borderRadius: "sm" }),
  { blockSize: "1.25em", display: "inline-block", verticalAlign: "middle" },
]);
export const measure = style({
  blockSize: 0,
  display: "block",
  letterSpacing: "normal",
  visibility: "hidden",
  whiteSpace: "nowrap",
});
export const bottom = sprinkles({ paddingBlock: 2 });
