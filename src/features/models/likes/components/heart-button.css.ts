import { createVar, globalStyle, style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { sprinkles } from "@/styles/sprinkles.css";
import { vars } from "@/styles/theme.css";

const { colors, sizes, spacing, easings } = vars;
const iconColor = createVar();
const anchor = "var(--model-heart-anchor)";

export const heartButtonRecipe = recipe({
  base: {
    columnGap: spacing[1],
    flexWrap: "wrap",
    position: "relative",
    transitionTimingFunction: easings.smoothInOut,
    zIndex: 5,
  },
  defaultVariants: { guest: false, visual: "unliked" },
  variants: {
    guest: {
      false: {
        selectors: {
          "&:is(:hover, [data-hover]):not(:disabled)": {
            vars: { [iconColor]: colors["like.hover"] },
          },
        },
      },
      true: { anchorName: anchor },
    },
    visual: {
      liked: { vars: { [iconColor]: colors.like } },
      pending: {
        cursor: "progress",
        vars: { [iconColor]: colors["like.pending"] },
      },
      unliked: {},
    },
  },
  compoundVariants: [
    {
      variants: { guest: true, visual: "unliked" },
      style: { vars: { [iconColor]: colors["text.placeholder"] } },
    },
  ],
});

// Only the glyph changes colour; the count keeps the ghost button's colour.
export const heartIcon = style({
  blockSize: sizes[6],
  inlineSize: sizes[6],
  color: iconColor,
  "@media": {
    "(prefers-reduced-motion: no-preference)": {
      transitionDuration: vars.durations.normal,
      transitionProperty: "color",
      transitionTimingFunction: easings.smoothInOut,
    },
  },
});

export const heartGuestRootClassName = sprinkles({ display: "inline-flex" });

// The anchor polyfill needs named tries rather than bare position areas.
globalStyle("@position-try --heart-bottom", { positionArea: "bottom" });
globalStyle("@position-try --heart-left", { positionArea: "left" });
globalStyle("@position-try --heart-right", { positionArea: "right" });

export const heartSignInHintClassName = style({
  backgroundColor: colors["bg.surface"],
  borderColor: colors["border.subtle"],
  borderWidth: 1,
  boxShadow: vars.shadows.md,
  color: colors["text.secondary"],
  fontSize: vars.fontSizes.xs,
  fontWeight: vars.fontWeights.medium,
  marginInline: 0,
  marginBlock: spacing[1],
  maxInlineSize: sizes[64],
  paddingBlock: spacing[1],
  paddingInline: spacing[2],
  pointerEvents: "none",
  position: "fixed",
  positionAnchor: anchor,
  positionArea: "top",
  positionTryFallbacks: "--heart-bottom, --heart-left, --heart-right",
  positionVisibility: "anchors-visible",
  borderRadius: vars.radii.md,
  whiteSpace: "nowrap",
  zIndex: 50,
  selectors: {
    // Override the UA's closed popover display without intercepting sign-in.
    "a:is(:hover, :focus-visible) + &": { display: "block !important" },
  },
});

export const heartCountClassName = style({
  fontFamily: vars.fonts.mono,
  fontVariantNumeric: "tabular-nums",
});

export const heartSkeleton = style([
  sprinkles({ display: "flex", alignItems: "center", borderRadius: "sm" }),
  { blockSize: sizes[6], inlineSize: sizes[12], marginInlineEnd: spacing[1] },
]);
