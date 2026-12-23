import { style } from "@vanilla-extract/css";

import * as card from "./card-parts.css";
import { vars } from "@/styles/theme.css";

const { sizes, spacing } = vars;
const mobile = "(width < 35rem)";
const split = "most-liked (min-inline-size: 28rem)";

export const MOST_LIKED_IMAGE_SIZES =
  "(min-width: 62.5rem) 144px, (min-width: 35rem) 45vw, 80vw";

export const sectionClassName = style({
  marginBlockStart: "clamp(2.5rem, 5vw, 4rem)",
});

export const headerClassName = style({
  alignItems: "baseline",
  columnGap: spacing[8],
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  rowGap: spacing[3],
});

// The phone rail leaves a peek of the next card. Each card decides its own split.
export const listClassName = style({
  containerName: "models-grid",
  containerType: "inline-size",
  minInlineSize: 0,
  columnGap: spacing[6],
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  marginBlockStart: spacing[5],
  rowGap: spacing[4],
  "@media": {
    [mobile]: {
      "::-webkit-scrollbar": { display: "none" },
      columnGap: spacing[4],
      gridAutoColumns: "82%",
      gridAutoFlow: "column",
      gridTemplateColumns: "none",
      overflowX: "auto",
      overscrollBehaviorInline: "contain",
      scrollbarWidth: "none",
      scrollSnapType: "x mandatory",
    },
  },
});

export const cardContainerClassName = style({
  containerName: "most-liked",
  containerType: "inline-size",
  minInlineSize: 0,
  "@media": {
    [mobile]: { scrollSnapAlign: "start" },
    [`${mobile} and (prefers-reduced-motion: no-preference)`]: {
      "@supports": {
        "(animation-timeline: scroll())": {
          vars: { "--slide-distance": spacing[5] },
          animationDuration: "auto",
          animationFillMode: "both",
          animationName: "fade-in, slide-in",
          animationRange: "entry 0% cover 35%",
          animationTimeline: "view(inline)",
          animationTimingFunction: vars.easings.glide,
        },
      },
    },
  },
});

export const cardSurfaceClassName = style([
  card.surface,
  card.interactive,
  {
    blockSize: sizes.full,
    gridTemplateColumns: "minmax(0, 1fr)",
    transitionProperty: "translate, box-shadow",
    selectors: {
      "&:is(:hover, [data-hover])": {
        boxShadow: vars.shadows.xl,
        translate: `0 calc(-1 * ${spacing["1.5"]})`,
      },
    },
    "@container": {
      [split]: { gridTemplateColumns: `${sizes[36]} minmax(0, 1fr)` },
    },
  },
]);

export const mediaClassName = style([
  card.media,
  {
    "@container": {
      [split]: {
        aspectRatio: "auto",
        blockSize: sizes.full,
        minBlockSize: sizes[36],
      },
    },
  },
]);

export const copyClassName = style({
  display: "flex",
  flexDirection: "column",
  minInlineSize: 0,
  padding: spacing[4],
  "@container": { [split]: { paddingInlineStart: spacing[6] } },
});

export const titleClassName = style([
  card.title,
  {
    fontFamily: vars.fonts.display,
    margin: 0,
    "@container": { [split]: { fontSize: vars.fontSizes.lg } },
  },
]);

export const descriptionClassName = style([
  card.description,
  {
    fontSize: "0.8125rem",
    lineHeight: 1.45,
    margin: 0,
    marginBlockStart: spacing[2],
    "@container": { [split]: { fontSize: vars.fontSizes.sm } },
  },
]);

export const metaClassName = style([
  card.meta,
  { marginBlockStart: spacing[3] },
]);
export const mostLikedSkeletonTitle = style([
  card.skeletonTitle,
  { blockSize: sizes[4] },
]);
export const mostLikedSkeletonLine = style({ blockSize: sizes[3] });
