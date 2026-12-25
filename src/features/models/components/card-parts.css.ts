import { globalStyle, style } from "@vanilla-extract/css";

import { between } from "@/styles/layout.css";
import { sprinkles } from "@/styles/sprinkles.css";
import { textStyles } from "@/styles/text-styles.css";
import { vars } from "@/styles/theme.css";

// Progressive enhancement: csstype doesn't yet include corner-shape.
const squircle = { cornerShape: "squircle" } as const;

export const surface = style([
  sprinkles({
    backgroundColor: "bg.surface",
    boxShadow: "md",
    display: "grid",
    overflow: "hidden",
  }),
  { ...squircle, borderRadius: vars.radii.lg },
]);

export const interactive = style([
  sprinkles({
    position: "relative",
    transitionDuration: "normal",
    transitionTimingFunction: "glide",
  }),
]);

globalStyle(`${interactive}:has([data-progress='true']) *`, {
  cursor: "progress",
});

export const listingCorners = style({
  ...squircle,
  borderTopLeftRadius: "inherit",
  borderTopRightRadius: "inherit",
});

export const media = style([
  sprinkles({
    backgroundColor: "bg.muted",
    overflow: "hidden",
    position: "relative",
  }),
  { aspectRatio: "1 / 1" },
]);

export const image = style({ objectFit: "cover" });

const clamped = style({
  display: "-webkit-box",
  minInlineSize: 0,
  overflow: "hidden",
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
});

export const title = style([
  clamped,
  textStyles.cardTitle,
  sprinkles({ color: "text.primary" }),
]);

export const description = style([
  clamped,
  textStyles.bodySmall,
  sprinkles({ color: "text.secondary" }),
]);

export const titleLink = style({
  color: "inherit",
  textDecoration: "none",
  ":focus-visible": {
    outline: `2px solid ${vars.colors["brand.ring"]}`,
    outlineOffset: 2,
  },
});

export const linkOverlay = sprinkles({
  blockSize: "full",
  inlineSize: "full",
  inset: 0,
  position: "absolute",
  zIndex: 20,
});

export const meta = style([
  between,
  sprinkles({ flexWrap: "nowrap", gap: 2, position: "relative" }),
  { zIndex: 50 },
]);

export const category = style({ flex: "1 1 auto", minInlineSize: 0 });
export const likeRow = style({ flexShrink: 0 });
globalStyle(`${likeRow} > form`, { alignItems: "center", display: "flex" });

export const skeletonTitle = style({
  borderRadius: vars.radii.sm,
  inlineSize: "75%",
});

export const skeletonLines = style({
  display: "grid",
  rowGap: vars.spacing[2],
});
globalStyle(`${skeletonLines} > div`, { borderRadius: vars.radii.sm });
globalStyle(`${skeletonLines} > div:last-child`, { inlineSize: "83.333333%" });

export const skeletonCategory = style({
  blockSize: vars.sizes[7],
  borderRadius: vars.radii.full,
  inlineSize: vars.sizes[20],
});
