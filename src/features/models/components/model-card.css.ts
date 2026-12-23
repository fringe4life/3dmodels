import { globalStyle, keyframes, style } from "@vanilla-extract/css";

import * as card from "./card-parts.css";
import { vars } from "@/styles/theme.css";

const { sizes, spacing, fontSizes, durations } = vars;
const split = "models-grid (min-inline-size: 28rem)";

// The listing adds 1rem on each side of the 28rem split.
export const MODEL_CARD_IMAGE_SIZES =
  "(max-width: 30rem) calc(100vw - 2rem), 10rem";

export const modelCardEnter = style({});
export const modelCardExit = style({});
globalStyle(`::view-transition-new(*.${modelCardEnter}):only-child`, {
  vars: { "--slide-distance": "-20px" },
  animationDuration: durations.slow,
  animationName: "fade-in, slide-in",
});
globalStyle(`::view-transition-old(*.${modelCardExit}):only-child`, {
  vars: { "--slide-distance": "20px" },
  animationDuration: durations.slow,
  animationName: "fade-out, slide-out",
});

const animateModelIn = keyframes({
  "20%": { opacity: 0, translate: "0 25%" },
  "100%": { opacity: 1, translate: "0 0" },
});
const animateModelOut = keyframes({
  from: { opacity: 1, translate: "0 0" },
  to: { opacity: 0, translate: "0 -25%" },
});

// Four shared content tracks and a fifth row for the gutter.
export const modelCardContainer = style({
  display: "grid",
  gridRow: "span 5",
  gridTemplateRows: "subgrid",
  minInlineSize: 0,
  rowGap: 0,
  "::after": {
    blockSize: sizes[6],
    content: '""',
    gridRow: "5",
    pointerEvents: "none",
  },
});

export const modelCardSkeletonSurface = style([
  card.surface,
  {
    gridColumn: "1 / -1",
    gridRow: "span 4",
    gridTemplateAreas: '"media" "title" "description" "meta"',
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateRows: "subgrid",
    minInlineSize: 0,
    rowGap: 0,
    "@container": {
      [split]: {
        gridTemplateAreas:
          '"media title" "media description" "media meta" "media meta"',
        gridTemplateColumns: `clamp(${sizes[32]}, 40%, ${sizes[40]}) minmax(0, 1fr)`,
      },
    },
  },
]);

export const modelCardSurface = style([
  modelCardSkeletonSurface,
  card.interactive,
  {
    cursor: "pointer",
    isolation: "isolate",
    transitionProperty: "translate",
    "::after": {
      borderRadius: "inherit",
      boxShadow: vars.shadows.xl,
      content: '""',
      inset: 0,
      opacity: 0,
      position: "absolute",
      transitionDuration: durations.normal,
      transitionProperty: "opacity",
      zIndex: -1,
    },
    selectors: {
      "&:is(:hover, [data-hover])": { translate: `0 calc(${sizes[2]} * -1)` },
      "&:is(:hover, [data-hover])::after": { opacity: 1 },
    },
    "@media": {
      "(hover: none)": {
        "@supports": {
          "(animation-timeline: scroll())": {
            animationDuration: "auto",
            animationFillMode: "forwards",
            animationName: `${animateModelIn}, ${animateModelOut}`,
            animationRange: "entry, exit 50%",
            animationTimeline: "view()",
            animationTimingFunction: vars.easings.glide,
          },
        },
      },
    },
  },
]);

export const modelCardMedia = style([
  card.media,
  card.listingCorners,
  {
    contain: "paint",
    gridArea: "media",
    minInlineSize: 0,
    "@container": {
      [split]: {
        aspectRatio: "auto",
        blockSize: sizes.full,
        borderRadius: "inherit",
      },
    },
  },
]);

const inset = style({
  paddingInline: spacing[4],
  "@container": { [split]: { paddingInline: spacing[5] } },
});

export const modelCardTitle = style([
  card.title,
  inset,
  {
    gridArea: "title",
    paddingBlockStart: spacing[4],
    "@container": { [split]: { fontSize: fontSizes.lg } },
  },
]);

export const modelCardDescription = style([
  card.description,
  inset,
  {
    fontSize: fontSizes.xs,
    gridArea: "description",
    lineHeight: vars.lineHeights.normal,
    paddingBlockStart: spacing[2],
    "@container": {
      [split]: { fontSize: fontSizes.sm },
      "models-grid (min-inline-size: 48rem)": { WebkitLineClamp: 3 },
    },
  },
]);

export const modelCardMeta = style([
  card.meta,
  inset,
  { gridArea: "meta", paddingBlock: `${spacing[2]} ${spacing[4]}` },
]);

export const modelCardSkeletonTitle = style([
  card.skeletonTitle,
  { blockSize: sizes[5] },
]);
export const modelCardSkeletonLine = style({ blockSize: sizes[4] });
