import { globalKeyframes, globalStyle } from "@vanilla-extract/css";

import { vars } from "./theme.css";

globalStyle("html", {
  "@layer": {
    base: {
      containerType: "scroll-state",
      fontFamily: vars.fonts.sans,
      scrollBehavior: "smooth",
      scrollbarGutter: "stable",
      scrollbarWidth: "thin",
    },
  },
});
globalStyle("h1, h2, h3, h4, h5, h6", {
  "@layer": { base: { fontFamily: vars.fonts.display } },
});
globalStyle("code, kbd, pre, samp", {
  "@layer": { base: { fontFamily: vars.fonts.mono } },
});
// Preserve the names used by unported views.
const animations = {
  spin: { to: { transform: "rotate(360deg)" } },
  "fade-in": {
    from: {
      filter: "blur(2px)",
      opacity: 0,
    },
    to: {
      filter: "blur(0px)",
      opacity: 1,
    },
  },
  "fade-out": {
    from: {
      filter: "blur(2px)",
      opacity: 1,
    },
    to: {
      filter: "blur(0px)",
      opacity: 0,
    },
  },
  /** Loading placeholder highlight sweeps across the skeleton surface */
  skeletonShimmer: {
    from: { backgroundPosition: "-200% 0" },
    to: { backgroundPosition: "200% 0" },
  },
  "slide-in": {
    from: {
      translate: "var(--slide-distance)",
    },
    to: {
      translate: "0 0",
    },
  },
  "slide-in-y": {
    from: {
      translate: "0 var(--slide-distance-y)",
    },
    to: {
      translate: "0 0",
    },
  },
  "slide-out": {
    from: {
      translate: "0 0",
    },
    to: {
      translate: "var(--slide-distance)",
    },
  },
  "slide-out-y": {
    from: {
      translate: "0 0",
    },
    to: {
      translate: "0 var(--slide-distance-y)",
    },
  },
} as const;
for (const [name, frames] of Object.entries(animations)) {
  globalKeyframes(name, frames);
}
