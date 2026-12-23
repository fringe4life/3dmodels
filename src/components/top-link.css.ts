import { style } from "@vanilla-extract/css";

import { sprinkles } from "../styles/sprinkles.css";
import { vars } from "../styles/theme.css";

export const topLink = style([
  sprinkles({
    alignItems: "center",
    display: "flex",
    justifyContent: "center",
    borderRadius: "full",
    position: "fixed",
    boxShadow: "sm",
    transitionDuration: "normal",
    transitionTimingFunction: "glide",
  }),
  {
    backgroundColor: vars.colors["bg.surface"],
    blockSize: vars.sizes[10],
    inlineSize: vars.sizes[10],
    insetBlockEnd: vars.spacing[5],
    insetInlineEnd: vars.spacing[5],
    padding: vars.spacing[2],
    transitionProperty: "translate, background-color",
    translate: `${vars.sizes[28]} 0`,
    zIndex: 1000,
    ":hover": { backgroundColor: vars.colors["bg.muted"] },
    "@container": { "scroll-state(scrollable: top)": { translate: "0" } },
  },
]);
