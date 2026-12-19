import { style } from "@vanilla-extract/css";
import { vars } from "../styles/theme.css";
import { skeletonEnter } from "./skeleton.css";

export const fullWidth = style({
  "@layer": { recipes: { inlineSize: vars.sizes.full } },
});

export const spinner = style([
  skeletonEnter,
  {
    blockSize: vars.sizes[5],
    inlineSize: vars.sizes[5],
    display: "none",
    selectors: { ".group:disabled &": { display: "block" } },
    "@media": {
      "(prefers-reduced-motion: no-preference)": {
        animationDuration: vars.durations.slow,
        animationIterationCount: "infinite",
        animationName: "spin",
      },
    },
  },
]);

export const visuallyHidden = style({
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
  borderWidth: 0,
});
