import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "@/styles/theme.css";

// The wide chip row scrolls inside the nav, not the page.
export const categoryList = style({
  display: "grid",
  gap: vars.spacing[4],
  gridAutoColumns: "max-content",
  gridAutoFlow: "column",
  inlineSize: "max-content",
  paddingBlock: vars.spacing[2],
  paddingInline: vars.spacing[4],
  "@media": {
    "(min-width: 48rem)": {
      gridAutoFlow: "row",
      // The rail's width, not the widest row's: a row that carries a figure
      // (an owner listing's count) would otherwise widen the whole column past
      // the sidebar and put the figure in the rail's fade. A label with no room
      // left wraps instead of pushing the column out (`NavLink`).
      gridTemplateColumns: "minmax(0, 1fr)",
      maxInlineSize: "100%",
      paddingBlock: 0,
      paddingInline: 0,
    },
  },
});

export const enterBlock = style({});
export const exitBlock = style({});
globalStyle(`::view-transition-new(*.${enterBlock})`, {
  vars: { "--slide-distance-y": "-20px" },
  animationDuration: vars.durations.normal,
  animationName: "fade-in, slide-in-y",
  animationTimingFunction: vars.easings.glide,
});
globalStyle(`::view-transition-old(*.${exitBlock})`, {
  vars: { "--slide-distance-y": "20px" },
  animationDuration: vars.durations.normal,
  animationName: "fade-out, slide-out-y",
  animationTimingFunction: vars.easings.glide,
});
