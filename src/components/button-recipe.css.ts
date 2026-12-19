import type { StyleRule } from "@vanilla-extract/css";
import type { RecipeVariants } from "@vanilla-extract/recipes";
import { recipe } from "@vanilla-extract/recipes";
import { vars } from "../styles/theme.css";

const { colors, spacing, sizes, fontSizes, radii } = vars;
const disabled =
  ":is(:disabled, [disabled], [data-disabled], [aria-disabled=true])";
const hover = "&:is(:hover, [data-hover])";

// Caller utilities (including the Panda heart and sign-out styles) win.
const buttonStyle = (recipes: StyleRule) => ({ "@layer": { recipes } });

const bordered = {
  borderWidth: 1,
  boxShadow: vars.shadows.sm,
};

const outline = {
  ...bordered,
  backgroundColor: colors["bg.surface"],
  borderColor: colors["border.strong"],
  color: colors["text.primary"],
};

export const buttonRecipe = recipe({
  base: buttonStyle({
    alignItems: "center",
    cursor: "pointer",
    display: "inline-flex",
    fontWeight: vars.fontWeights.medium,
    justifyContent: "center",
    selectors: {
      [`&${disabled}`]: { cursor: "not-allowed", opacity: 0.5 },
      "&:is(:focus-visible, [data-focus-visible])": {
        outline: `2px solid ${colors["brand.ring"]}`,
        outlineOffset: spacing[2],
      },
    },
    "@media": {
      "(prefers-reduced-motion: no-preference)": {
        transitionDuration: vars.durations.normal,
        transitionProperty:
          "color, background-color, border-color, scale, opacity",
        transitionTimingFunction: "ease-in-out",
      },
    },
  }),
  defaultVariants: { density: "default", size: "md", variant: "primary" },
  variants: {
    density: {
      compact: buttonStyle({ gap: spacing[1] }),
      default: buttonStyle({ gap: spacing[2] }),
    },
    size: {
      bare: buttonStyle({ padding: 0 }),
      icon: buttonStyle({
        blockSize: sizes[8],
        inlineSize: sizes[8],
        borderRadius: radii.md,
      }),
      lg: buttonStyle({
        fontSize: fontSizes.md,
        paddingBlock: spacing[3],
        paddingInline: spacing[6],
        borderRadius: radii.md,
      }),
      md: buttonStyle({
        fontSize: fontSizes.sm,
        paddingBlock: spacing[2],
        paddingInline: spacing[4],
        borderRadius: radii.md,
      }),
      pill: buttonStyle({
        fontSize: fontSizes.sm,
        paddingBlock: spacing[1],
        paddingInline: spacing[3],
        borderRadius: radii.full,
      }),
      sm: buttonStyle({
        fontSize: fontSizes.xs,
        paddingBlock: spacing[1],
        paddingInline: spacing[2],
        borderRadius: radii.md,
      }),
    },
    variant: {
      brandOutline: buttonStyle({
        ...outline,
        selectors: {
          [`${hover}:not(${disabled})`]: {
            backgroundColor: colors["brand.muted"],
            borderColor: colors.brand,
            color: colors["text.inverse"],
          },
        },
      }),
      ghost: buttonStyle({
        color: colors["text.muted"],
        selectors: {
          [`${hover}:not(${disabled})`]: {
            color: colors["text.secondary"],
            scale: "1.05",
          },
          [`&:is(:active, [data-active]):not(${disabled})`]: { scale: "0.95" },
        },
      }),
      outline: buttonStyle({
        ...outline,
        selectors: {
          [`${hover}:not(${disabled})`]: {
            backgroundColor: colors["bg.muted"],
          },
        },
      }),
      primary: buttonStyle({
        ...bordered,
        backgroundColor: colors.brand,
        borderColor: colors.brand,
        color: colors["text.inverse"],
        selectors: {
          [hover]: {
            backgroundColor: colors["brand.hover"],
            borderColor: colors["brand.hover"],
          },
        },
      }),
    },
  },
});

export type ButtonVariantProps = NonNullable<
  RecipeVariants<typeof buttonRecipe>
>;
