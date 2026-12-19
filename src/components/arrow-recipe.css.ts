import { createVar } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";
import { vars } from "../styles/theme.css";

const sign = createVar();
const travel = createVar();
const press = createVar();
const group =
  ".group:not(:disabled, [disabled], [data-disabled], [aria-disabled=true])";

export const arrowRecipe = recipe({
  base: {
    "@layer": {
      recipes: {
        color: vars.colors["text.muted"],
        flexShrink: 0,
        scale: "1",
        translate: "0",
        selectors: {
          [`${group}:is(:hover, :focus, [data-hover], [data-focus]) &`]: {
            color: vars.colors.brand,
            translate: `calc(${sign} * ${travel}) 0`,
          },
          [`${group}:is(:active, [data-active]) &`]: {
            color: vars.colors.brand,
            scale: "0.9",
            translate: `calc(${sign} * ${press}) 0`,
          },
        },
        "@media": {
          "(prefers-reduced-motion: no-preference)": {
            transitionDuration: vars.durations.normal,
            transitionProperty: "color, translate, scale",
            transitionTimingFunction: vars.easings.glide,
          },
        },
      },
    },
  },
  defaultVariants: { direction: "right", distance: "default", size: "md" },
  variants: {
    direction: {
      left: { vars: { [sign]: "-1" } },
      right: { vars: { [sign]: "1" } },
    },
    distance: {
      compact: { vars: { [travel]: "0.1875rem", [press]: vars.spacing[0.5] } },
      default: {
        vars: { [travel]: vars.spacing[1.5], [press]: vars.spacing[1] },
      },
    },
    size: {
      lg: { width: vars.sizes[4], height: vars.sizes[4] },
      // Match the link's responsive type size, as react-icons did under Panda.
      md: { width: "1em", height: "1em" },
      sm: { width: vars.sizes[3], height: vars.sizes[3] },
    },
  },
});
