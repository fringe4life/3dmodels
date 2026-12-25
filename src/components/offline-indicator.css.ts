import { style } from "@vanilla-extract/css";

import { visuallyHidden } from "../styles/layout.css";
import { sprinkles } from "../styles/sprinkles.css";
import { textStyles } from "../styles/text-styles.css";
import { vars } from "../styles/theme.css";

const { spacing, sizes, fontSizes } = vars;
const md = "(min-width: 48rem)";
export const indicator = style([
  sprinkles({
    alignItems: "center",
    backgroundColor: "bg.surface",
    borderColor: "border.subtle",
    borderWidth: 1,
    color: "text.secondary",
    display: "flex",
    flexShrink: 0,
    justifySelf: "center",
    borderRadius: "full",
    boxShadow: "sm",
  }),
  {
    fontSize: fontSizes.xs,
    gap: spacing[1.5],
    padding: spacing[1],
    whiteSpace: "nowrap",
    "@media": {
      [md]: {
        fontSize: fontSizes.sm,
        gap: spacing[2],
        paddingBlock: spacing[2],
        paddingInline: spacing[3],
      },
    },
  },
]);
export const badge = style([
  sprinkles({
    alignItems: "center",
    backgroundColor: "brand.subtle",
    borderRadius: "full",
    display: "inline-flex",
    flexShrink: 0,
    justifyContent: "center",
  }),
  {
    blockSize: sizes[6],
    inlineSize: sizes[6],
    "@media": { [md]: { blockSize: sizes[7], inlineSize: sizes[7] } },
  },
]);
export const icon = style({
  blockSize: sizes[4],
  inlineSize: sizes[4],
  color: vars.colors.brand,
});
export const label = style([
  visuallyHidden,
  textStyles.action,
  {
    "@container": {
      "navbar (min-inline-size: 20ch)": {
        width: "auto",
        height: "auto",
        clipPath: "none",
        margin: 0,
        overflow: "visible",
        position: "static",
        whiteSpace: "normal",
      },
    },
  },
]);
export const supportingText = style({
  color: vars.colors["text.muted"],
  display: "none",
  "@container": { "navbar (min-inline-size: 50ch)": { display: "inline" } },
});
