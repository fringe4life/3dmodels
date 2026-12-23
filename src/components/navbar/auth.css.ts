import { style } from "@vanilla-extract/css";

import { sprinkles } from "../../styles/sprinkles.css";
import { vars } from "../../styles/theme.css";

const { colors, sizes } = vars;
export const row = sprinkles({ display: "flex", alignItems: "center", gap: 2 });
export const avatar = style([
  sprinkles({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "full",
    overflow: "hidden",
    position: "relative",
  }),
  { blockSize: sizes[8], inlineSize: sizes[8] },
]);
export const image = style({
  blockSize: sizes.full,
  inlineSize: sizes.full,
  objectFit: "cover",
});
export const fallback = sprinkles({
  blockSize: "full",
  inlineSize: "full",
  color: "text.secondary",
});
export const icon = style({ blockSize: sizes[5], inlineSize: sizes[5] });
export const placeholder = style({
  blockSize: sizes[8],
  inlineSize: 52,
  borderRadius: vars.radii.sm,
});
export const signOut = style({
  inlineSize: sizes.fit,
  color: colors["text.placeholder"],
  transitionDuration: vars.durations.normal,
  transitionProperty:
    "color, background-color, border-color, text-decoration-color",
  ":hover": { color: colors.brand },
  ":disabled": {
    color: colors["text.secondary"],
    cursor: "progress",
    opacity: 0.75,
  },
});
