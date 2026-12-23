import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "@/styles/theme.css";

export const likesUpdateIncrease = style({});
export const likesUpdateDecrease = style({});

for (const transition of [likesUpdateIncrease, likesUpdateDecrease]) {
  const increase = transition === likesUpdateIncrease;
  globalStyle(`::view-transition-group(*.${transition})`, {
    animationDuration: vars.durations.normal,
    "@media": {
      "(prefers-reduced-motion: reduce)": { animationDuration: "0s" },
    },
  });
  globalStyle(`::view-transition-new(*.${transition})`, {
    vars: { "--slide-distance-y": increase ? "-10px" : "10px" },
    animationName: increase ? "fade-out, slide-out-y" : "fade-in, slide-in-y",
    animationTimingFunction: vars.easings.inDramatic,
  });
  globalStyle(`::view-transition-old(*.${transition})`, {
    vars: { "--slide-distance-y": increase ? "8px" : "-8px" },
    animationName: "slide-out-y, fade-out",
    animationTimingFunction: vars.easings.outDramatic,
  });
}
