import { keyframes, style } from "@vanilla-extract/css";

import { sprinkles } from "../styles/sprinkles.css";
import { vars } from "../styles/theme.css";

const scroll = "(animation-timeline: scroll())";
const timeline = {
  animationTimeline: "scroll()",
  animationFillMode: "both",
  animationTimingFunction: "linear",
} as const;

export const track = style([
  sprinkles({
    display: "block",
    flexShrink: 0,
    inlineSize: "full",
    insetInline: 0,
    position: "fixed",
    zIndex: 20,
  }),
  {
    backgroundColor: `color-mix(in oklab, ${vars.colors["text.placeholder"]} 15%, transparent)`,
    blockSize: vars.sizes[2],
    pointerEvents: "none",
    "@supports": {
      [scroll]: {
        ...timeline,
        animationName: keyframes({ to: { opacity: 1 } }),
        animationRange: "100px 100%",
        opacity: 0,
      },
    },
  },
]);
export const fill = style([
  sprinkles({
    backgroundColor: "brand",
    blockSize: "full",
    inlineSize: "full",
  }),
  {
    transform: "scaleX(0)",
    transformOrigin: "inline-start",
    "@supports": {
      [scroll]: {
        ...timeline,
        animationName: keyframes({ to: { transform: "scaleX(1)" } }),
        animationRange: "0% 100%",
      },
    },
  },
]);
