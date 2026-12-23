import { style } from "@vanilla-extract/css";

import { vars } from "../styles/theme.css";

// This document can render without the root layout's reset or typography.
export const body = style({
  backgroundColor: vars.colors["bg.surface"],
  color: vars.colors["neutral.900"],
  fontFamily: vars.fonts.sans,
  lineHeight: vars.lineHeights.normal,
  margin: 0,
  minBlockSize: "100dvh",
});

export const container = style({
  boxSizing: "border-box",
  display: "grid",
  gap: vars.spacing[6],
  minBlockSize: "100dvh",
  paddingBlock: vars.spacing[12],
  paddingInline: vars.spacing[6],
  placeContent: "center",
});

export const content = style({
  maxInlineSize: vars.sizes.md,
  textAlign: "center",
});

export const heading = style({
  fontFamily: vars.fonts.display,
  fontSize: vars.fontSizes["2xl"],
  fontWeight: vars.fontWeights.semibold,
  margin: 0,
  textWrap: "balance",
});

export const message = style({
  color: vars.colors["text.prompt"],
  fontSize: vars.fontSizes.sm,
  margin: 0,
  marginBlockStart: vars.spacing[3],
});

export const actions = style({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: vars.spacing[4],
  justifyContent: "center",
});

export const retry = style({
  borderStyle: "solid",
  fontFamily: "inherit",
  lineHeight: "inherit",
});

export const home = style({
  color: vars.colors["text.prompt"],
  fontSize: vars.fontSizes.sm,
  textDecoration: "underline",
  textDecorationColor: vars.colors["neutral.300"],
  textUnderlineOffset: "4px",
  transitionProperty: "color",
  ":hover": { color: vars.colors["neutral.900"] },
  ":focus-visible": {
    outline: `2px solid ${vars.colors["brand.ring"]}`,
    outlineOffset: vars.spacing[2],
  },
});
