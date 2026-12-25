import { keyframes, style } from "@vanilla-extract/css";

import { vars } from "@/styles/theme.css";

const { sizes, spacing, colors } = vars;
const md = "(min-width: 48rem)";
const startMask = "linear-gradient(to right, black 95%, transparent 100%)";
const categoriesScrollMask = keyframes({
  "0%": { maskImage: startMask },
  "5%, 95%": {
    maskImage:
      "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
  },
  "100%": { maskImage: "linear-gradient(to right, transparent 0%, black 5%)" },
});

/** Rail plus content: one column on a phone, a sidebar from `md` up. */
export const layout = style({
  display: "grid",
  gridTemplateRows: "min-content 1fr",
  minBlockSize: sizes.full,
  minInlineSize: 0,
  "@media": {
    [md]: {
      columnGap: spacing[20],
      gridTemplateColumns: `${sizes.categoryWidthTablet} minmax(0, 1fr)`,
      gridTemplateRows: "1fr",
    },
  },
});

export const sidebar = style({
  backgroundColor: colors["bg.surface"],
  borderBlockEndWidth: 2,
  borderColor: colors["border.subtle"],
  maxInlineSize: "100%",
  minInlineSize: 0,
  position: "relative",
  "@media": {
    [md]: {
      borderBlockEndWidth: 0,
      gridColumnStart: 1,
      maxInlineSize: sizes.categoryWidthTablet,
    },
  },
});

export const rail = style({
  maxInlineSize: "100%",
  minInlineSize: 0,
  overflowX: "auto",
  position: "sticky",
  scrollbarWidth: "none",
  "::-webkit-scrollbar": { display: "none" },
  "@media": {
    [md]: {
      insetBlockStart: "6.5rem",
      maxBlockSize: "calc(100dvh - 7.5rem)",
      overflowX: "hidden",
      overflowY: "auto",
    },
  },
  "@supports": {
    "not (animation-timeline: scroll())": {
      maskImage: startMask,
      "@media": { [md]: { maskImage: "none" } },
    },
    "(animation-timeline: scroll())": {
      animationDuration: "auto",
      animationFillMode: "both",
      animationName: categoriesScrollMask,
      animationRange: "0% 100%",
      animationTimeline: "scroll(self inline)",
      animationTimingFunction: vars.easings.glide,
    },
  },
});

export const content = style({
  alignSelf: "start",
  minInlineSize: 0,
  paddingBlock: spacing[4],
});
