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
