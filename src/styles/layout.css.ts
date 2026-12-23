import { style } from "@vanilla-extract/css";

import { sprinkles } from "./sprinkles.css";

export const between = sprinkles({
  alignItems: "center",
  display: "flex",
  justifyContent: "space-between",
});

export const siteContainer = style([
  sprinkles({
    inlineSize: "full",
    maxInlineSize: "8xl",
    minInlineSize: 0,
    paddingInline: { base: 4, lg: 8, md: 6 },
  }),
  { "@layer": { utilities: { marginInline: "auto" } } },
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
