import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "@/styles/theme.css";

const { colors, durations, easings, sizes, spacing } = vars;
const motion = "(prefers-reduced-motion: no-preference)";

export const input = style({
  backgroundColor: colors["bg.surface"],
  borderColor: `color-mix(in oklab, ${colors.searchInput} 20%, transparent)`,
  borderWidth: 1,
  borderRadius: vars.radii.full,
  color: colors["text.muted"],
  fontSize: vars.fontSizes.sm,
  inlineSize: sizes.full,
  inset: 0,
  paddingBlock: spacing[3],
  paddingInline: spacing[5],
  position: "absolute",
  "::placeholder": { color: colors["text.muted"] },
  ":focus": { outline: "none", borderColor: colors.searchInput },
  ":focus-visible": { outline: `2px solid ${colors.searchInput}` },
  "@media": {
    [motion]: {
      transitionDuration: durations.normal,
      transitionProperty:
        "color, background-color, border-color, outline-color",
    },
  },
});
export const skeleton = style({
  blockSize: sizes.full,
  borderColor: colors.searchInput,
  borderWidth: 1,
  inlineSize: sizes.full,
  borderRadius: vars.radii.full,
});
export const skeletonColor = `color-mix(in oklab, ${colors["text.placeholder"]} 20%, transparent)`;

export const spinner = style({
  blockSize: sizes[5],
  inlineSize: sizes[5],
  color: colors["text.muted"],
  fontSize: vars.fontSizes.sm,
  insetBlockStart: "50%",
  insetInlineEnd: spacing[5],
  position: "absolute",
  translate: "0 -50%",
  "@media": {
    [motion]: { animation: `spin ${durations.slow} linear infinite` },
  },
});

export const searchSpinnerQuick = style({});
export const searchSpinnerStandard = style({});
for (const transition of [searchSpinnerQuick, searchSpinnerStandard]) {
  globalStyle(`::view-transition-group(*.${transition})`, {
    animationDuration:
      transition === searchSpinnerQuick ? durations.fast : durations.slow,
    "@media": {
      "(prefers-reduced-motion: reduce)": { animationDuration: "0s" },
    },
  });
  globalStyle(`::view-transition-new(*.${transition})`, {
    animationName: "fade-in",
    animationTimingFunction: easings.inDramatic,
  });
  globalStyle(`::view-transition-old(*.${transition})`, {
    animationName: "fade-out",
    animationTimingFunction: easings.outDramatic,
  });
}
