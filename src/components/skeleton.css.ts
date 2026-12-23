import { style } from "@vanilla-extract/css";

import { vars } from "../styles/theme.css";

const motion = "(prefers-reduced-motion: no-preference)";

export const skeletonEnter = style({
  "@media": {
    [motion]: {
      "@starting-style": { filter: "blur(8px)" },
      transitionBehavior: "allow-discrete",
      transitionDuration: vars.durations.normal,
      transitionProperty: "filter",
    },
  },
});

const color = `var(--skeleton-color, ${vars.colors.border})`;
const highlight = `var(--skeleton-highlight, ${vars.colors.border})`;

export const skeleton = style([
  skeletonEnter,
  {
    backgroundColor: color,
    "@media": {
      [motion]: {
        animationDuration: "1.2s",
        animationIterationCount: "infinite",
        animationName: "skeletonShimmer",
        animationTimingFunction: vars.easings.glide,
        backgroundImage: `linear-gradient(90deg, ${color} 25%, ${highlight} 50%, ${color} 75%)`,
        backgroundPosition: "-200% 0",
        backgroundSize: "200% 100%",
      },
    },
  },
]);
