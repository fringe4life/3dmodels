import { globalStyle, style } from "@vanilla-extract/css";

import { sprinkles } from "../../styles/sprinkles.css";
import { vars } from "../../styles/theme.css";

const { colors, spacing } = vars;

export const mobile = "(width < 35rem)";
export const tablet = "(35rem <= width < 62.5rem)";
export const tabletDown = "(width < 62.5rem)";
export const displaySize = "clamp(3rem, 5.3vw, 4.25rem)";

export const heading = style([
  sprinkles({ fontFamily: "display", fontWeight: "heading" }),
  {
    letterSpacing: "-0.032em",
    lineHeight: 1.02,
    textWrap: "balance",
  },
]);

export const image = style([
  sprinkles({
    blockSize: "full",
    inlineSize: "full",
    inset: 0,
    position: "absolute",
  }),
  {
    maskMode: "alpha",
    maskRepeat: "no-repeat",
    maskSize: "100% 100%",
    objectFit: "cover",
  },
]);

export const mobileImage = style({
  "@media": { "(width >= 35rem)": { display: "none" } },
});
export const tabletImage = style({
  display: "none",
  "@media": { [tablet]: { display: "block" } },
});
export const desktopImage = style({
  "@media": { [tabletDown]: { display: "none" } },
});

export const browse = style([
  "group",
  sprinkles({
    alignItems: "center",
    borderColor: "brand",
    borderWidth: 2,
    color: "text.primary",
    display: "inline-flex",
    fontSize: "sm",
    fontWeight: "heading",
    justifyContent: "center",
    transitionDuration: "fast",
    transitionTimingFunction: "outDramatic",
  }),
  {
    backgroundColor: `color-mix(in oklab, ${colors.brand} 12%, white)`,
    inlineSize: vars.sizes.fit,
    textDecoration: "none",
    transitionProperty: "background-color, border-color, color, translate",
    ":focus-visible": {
      outline: `3px solid ${colors["brand.ring"]}`,
      outlineOffset: spacing[1],
    },
    ":hover": {
      backgroundColor: `color-mix(in oklab, ${colors.brand} 20%, white)`,
      translate: "0 -1px",
    },
    ":active": { backgroundColor: colors["brand.subtle"], translate: "0 0" },
  },
]);
globalStyle(`${browse} > svg`, { color: colors.brand });
