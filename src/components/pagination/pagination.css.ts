import { globalStyle, style } from "@vanilla-extract/css";

import { sprinkles } from "@/styles/sprinkles.css";
import { textStyles } from "@/styles/text-styles.css";
import { vars } from "@/styles/theme.css";

const { colors, radii, sizes, spacing } = vars;
export const pageControls = sprinkles({
  display: "flex",
  alignItems: "center",
  gap: 2,
});
export const limitControl = style([
  textStyles.figure,
  {
    alignItems: "center",
    backgroundColor: colors["bg.surface"],
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.md,
    color: colors["text.primary"],
    display: "inline-flex",
    gap: spacing[1],
    paddingBlock: spacing[1],
    paddingInline: spacing[2],
    ":hover": { borderColor: colors["border.strong"] },
    ":focus-visible": { borderColor: colors.brand },
  },
]);
export const limitOption = style({
  color: colors["text.primary"],
  paddingBlock: spacing[1],
  paddingInline: spacing[2],
  borderRadius: radii.sm,
  textDecoration: "none",
  ":focus-visible": {
    outline: `2px solid ${colors["brand.ring"]}`,
    outlineOffset: 2,
  },
  selectors: {
    '&[aria-current="page"]': {
      backgroundColor: colors["brand.subtle"],
    },
  },
});
/** The selected limit's label: a figure that also carries bold. */
export const limitOptionCurrent = textStyles.figureCurrent;

const placeholder = style({ blockSize: sizes[8], borderRadius: radii.sm });
export const limitSkeleton = style([placeholder, { inlineSize: sizes[14] }]);
export const pageSkeleton = style([placeholder, { inlineSize: sizes[6] }]);

export const enterLeft = style({});
export const enterRight = style({});
export const exitLeft = style({});
export const exitRight = style({});
for (const [transition, phase, distance, wideDistance] of [
  [enterLeft, "new", "calc(-100vw - 60px)", "-60px"],
  [enterRight, "new", "calc(100vw + 60px)", "60px"],
  [exitLeft, "old", "calc(-100vw - 60px)", "-60px"],
  [exitRight, "old", "calc(100vw + 60px)", "60px"],
] as const) {
  globalStyle(`::view-transition-${phase}(*.${transition})`, {
    vars: { "--slide-distance": distance },
    animationDuration: vars.durations.slow,
    animationName:
      phase === "new" ? "fade-in, slide-in" : "fade-out, slide-out",
    "@media": {
      "(min-width: 48rem)": { vars: { "--slide-distance": wideDistance } },
      "(prefers-reduced-motion: reduce)": { animation: "none" },
    },
  });
}
