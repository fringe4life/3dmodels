import { style } from "@vanilla-extract/css";

import { between } from "@/styles/layout.css";
import { sprinkles } from "@/styles/sprinkles.css";
import { vars } from "@/styles/theme.css";

const { sizes, spacing, colors } = vars;
const split = "model-detail (min-inline-size: 26rem)";

/**
 * The split measures the `model-detail` content box (26rem).
 * Frame adds `paddingInline: 4` (1rem/side). Outer gutters come from root
 * `siteContainer` (`paddingInline` 4 / 6 / 8 → 1rem / 1.5rem / 2rem per side).
 * Viewport at split ≈ 26rem + frame 2rem + shell base 2rem = 30rem.
 * Frame caps at `6xl` (72rem); at lg shell gutters add 4rem total → 76rem.
 */
const DETAIL_SPLIT_VIEWPORT = "30rem";
/** 6xl (72rem) + siteContainer lg gutters (4rem) */
const DETAIL_FRAME_MAX_VIEWPORT = "76rem";
/** siteContainer base (2rem) + frame (2rem) */
const DETAIL_STACKED_INLINE_PAD = "4rem";
/** Split media ≈ 0.94fr of surface; stay slightly conservative vs undersizing. */
const DETAIL_SPLIT_MEDIA_HINT = "calc(50vw - 2rem)";
const DETAIL_SPLIT_MEDIA_MAX = "34rem";

const MODEL_DETAIL_IMAGE_SIZES =
  `(max-width: ${DETAIL_SPLIT_VIEWPORT}) calc(100vw - ${DETAIL_STACKED_INLINE_PAD}), (max-width: ${DETAIL_FRAME_MAX_VIEWPORT}) ${DETAIL_SPLIT_MEDIA_HINT}, ${DETAIL_SPLIT_MEDIA_MAX}` as const;

const modelDetailFrame = style({
  alignSelf: "center",
  containerName: "model-detail",
  containerType: "inline-size",
  marginInline: "auto",
  maxInlineSize: sizes["6xl"],
  minInlineSize: 0,
  paddingBlock: spacing[8],
  paddingInline: spacing[4],
  borderRadius: vars.radii.lg,
});

const raised = {
  cornerShape: "squircle",
  overflow: "hidden",
  borderRadius: vars.radii.lg,
  boxShadow: vars.shadows.lg,
} as const;

const modelDetailSurface = style({
  ...raised,
  backgroundColor: colors["bg.surface"],
  display: "grid",
  gap: spacing[4],
  gridTemplateColumns: "minmax(0, 1fr)",
  minInlineSize: 0,
  "@container": {
    [split]: {
      alignItems: "stretch",
      gap: spacing[8],
      gridTemplateColumns: "minmax(0, 0.94fr) minmax(0, 1.06fr)",
    },
  },
});

const modelDetailMedia = style({
  ...raised,
  aspectRatio: "1 / 1",
  backgroundColor: colors["bg.muted"],
  contain: "content",
  position: "relative",
  "@container": {
    [split]: {
      alignSelf: "stretch",
      aspectRatio: "auto",
      blockSize: sizes.full,
      inlineSize: sizes.full,
      borderRadius: "inherit",
      boxShadow: "none",
    },
  },
});

const modelDetailImage = style({ objectFit: "cover" });

const modelDetailContent = style({
  display: "flex",
  flexDirection: "column",
  minInlineSize: 0,
  padding: spacing[4],
  "@container": {
    [split]: {
      alignSelf: "stretch",
      justifyContent: "center",
      paddingBlock: spacing[6],
      paddingInline: spacing[2],
    },
  },
});

const modelDetailTitle = style({
  fontSize: "clamp(1.75rem, 6.8cqi, 2.5rem)",
  fontWeight: vars.fontWeights.heading,
  lineHeight: vars.lineHeights.tight,
  marginBlockEnd: spacing[6],
});

const modelDetailCategory = style({
  alignSelf: "start",
  marginBlockEnd: spacing[6],
});

const modelDetailDescription = style({
  color: colors["text.secondary"],
  fontSize: "clamp(0.95rem, 3.4cqi, 1.125rem)",
  lineHeight: vars.lineHeights.relaxed,
  marginBlockEnd: spacing[6],
  maxInlineSize: "none",
});

/**
 * Date bucket (`serif`, tabular figures). The face change separates provenance
 * from the interactive footer controls without adding another weight.
 */
const modelDetailDate = style({
  fontFamily: vars.fonts.serif,
  fontVariantNumeric: "tabular-nums",
});

const modelDetailFooter = style([
  between,
  sprinkles({
    borderColor: "border.subtle",
    color: "text.muted",
    flexWrap: "wrap",
    paddingBlockStart: 4,
  }),
  {
    borderBlockStartWidth: 1,
    fontSize: "clamp(0.7rem, 2.25cqi, 0.875rem)",
    gap: spacing[3],
    marginBlockStart: "auto",
  },
]);

export const backLinkSkeleton = style({
  vars: { "--skeleton-color": colors["bg.muted"] },
  blockSize: sizes[8],
  inlineSize: sizes[20],
  borderRadius: vars.radii.md,
});

export {
  MODEL_DETAIL_IMAGE_SIZES,
  modelDetailCategory,
  modelDetailContent,
  modelDetailDate,
  modelDetailDescription,
  modelDetailFooter,
  modelDetailFrame,
  modelDetailImage,
  modelDetailMedia,
  modelDetailSurface,
  modelDetailTitle,
};
