import { globalStyle, style } from "@vanilla-extract/css";

import { sprinkles } from "../../../styles/sprinkles.css";
import { textStyles } from "../../../styles/text-styles.css";
import { vars } from "../../../styles/theme.css";

const { colors, fontSizes, sizes, spacing } = vars;

export const layout = sprinkles({
  display: "grid",
  minBlockSize: "full",
  placeContent: "center",
});

// The root siteContainer already supplies the inline gutters.
export const panel = style([
  sprinkles({ inlineSize: "full" }),
  { marginBlockStart: spacing[8], maxInlineSize: sizes.md },
]);

export const card = style([
  sprinkles({
    backgroundColor: "bg.surface",
    borderRadius: "md",
    boxShadow: "md",
  }),
  { padding: spacing[6] },
]);

export const title = style([
  textStyles.pageTitle,
  sprinkles({ color: "text.primary" }),
  {
    marginBlock: spacing[6],
    textAlign: "center",
    "@media": { "(min-width: 40rem)": { fontSize: fontSizes["3xl"] } },
  },
]);

export const stack = style({});
globalStyle(`${stack} > :not([hidden]) ~ :not([hidden])`, {
  marginBlockStart: spacing[4],
});

export const section = style({ marginBlockStart: spacing[6] });
export const divider = style({
  overflow: "hidden",
  textAlign: "center",
  whiteSpace: "nowrap",
});
const rule = {
  backgroundColor: colors.border,
  blockSize: sizes[0.5],
  content: '""',
  inlineSize: sizes.full,
  insetBlockStart: "50%",
  position: "absolute",
} as const;
export const dividerText = style([
  sprinkles({
    backgroundColor: "bg.surface",
    color: "text.muted",
    position: "relative",
  }),
  {
    display: "inline-block",
    "::before": {
      ...rule,
      insetInlineEnd: "100%",
      marginInlineEnd: spacing[2],
    },
    "::after": {
      ...rule,
      insetInlineStart: "100%",
      marginInlineStart: spacing[2],
    },
  },
]);

// Weight comes from the button recipe, which is already 700 at every size.
export const provider = style([
  sprinkles({ inlineSize: "full" }),
  { ":disabled": { cursor: "progress", opacity: 0.75 } },
]);
export const icon = style({ blockSize: sizes[5], inlineSize: sizes[5] });
export const terms = style([
  textStyles.meta,
  sprinkles({ color: "text.muted" }),
  { textAlign: "center" },
]);

export const footer = style([
  section,
  textStyles.meta,
  sprinkles({ color: "text.prompt" }),
  { textAlign: "center" },
]);
export const link = style([
  sprinkles({
    color: "brand",
    transitionDuration: "normal",
  }),
  {
    transitionProperty:
      "color, background-color, border-color, text-decoration-color",
    ":hover": { color: colors["brand.hover"] },
  },
]);

export const footerTransition = style({});
globalStyle(`::view-transition-group(*.${footerTransition})`, {
  animationDuration: vars.durations.slow,
  animationTimingFunction: vars.easings.glide,
});
globalStyle(`::view-transition-new(*.${footerTransition})`, {
  vars: { "--slide-distance-y": "-20px" },
  animationName: "fade-in, slide-in-y",
});
globalStyle(`::view-transition-old(*.${footerTransition})`, {
  vars: { "--slide-distance-y": "20px" },
  animationName: "fade-out, slide-out-y",
});
