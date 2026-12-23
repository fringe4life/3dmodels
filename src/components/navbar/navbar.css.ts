import { keyframes, style } from "@vanilla-extract/css";

import { between, siteContainer } from "../../styles/layout.css";
import { sprinkles } from "../../styles/sprinkles.css";
import { vars } from "../../styles/theme.css";

const { colors, sizes } = vars;
const elevate = keyframes({
  to: {
    borderRadius: "100dvw",
    boxShadow: `0 1px 2px color-mix(in oklab, ${colors.border} 20%, transparent), 0 2px 4px rgb(0 0 0 / 20%), 0 4px 8px rgb(0 0 0 / 10%)`,
    translate: `0 ${sizes[2]}`,
  },
});

export const shell = style([
  sprinkles({
    display: "flex",
    flexDirection: "column",
    gap: 2,
    paddingBlock: 4,
    position: "sticky",
    insetBlockStart: 0,
    insetInline: 0,
    zIndex: 20,
    transitionDuration: "normal",
    transitionTimingFunction: "soft",
  }),
  {
    backgroundColor: `color-mix(in oklab, ${colors["bg.surface"]} 65%, transparent)`,
    borderBlockEnd: `2px solid color-mix(in oklab, ${colors["text.placeholder"]} 20%, transparent)`,
    transitionProperty: "translate, border-radius",
    "@supports": {
      "(animation-timeline: scroll())": {
        animationFillMode: "both",
        animationName: elevate,
        animationRange: "100px 200px",
        animationTimeline: "scroll()",
        animationTimingFunction: "linear",
      },
    },
  },
]);

export const navigation = style([
  between,
  siteContainer,
  sprinkles({ position: "relative" }),
  {
    "@layer": {
      utilities: { containerName: "navbar", containerType: "inline-size" },
    },
  },
]);

export const actions = sprinkles({
  alignItems: "center",
  display: "flex",
  gap: { base: 2, sm: 4 },
});

export const logo = style({ cursor: "pointer", position: "relative" });
const wideLogo = "(min-width: 30rem)";
export const wordmark = style({
  blockSize: sizes[10],
  inlineSize: 200,
  display: "none",
  "@media": { [wideLogo]: { display: "block" } },
});
export const icon = style({
  blockSize: sizes[10],
  inlineSize: sizes[10],
  display: "block",
  "@media": { [wideLogo]: { display: "none" } },
});

export const desktop = style([
  sprinkles({ alignItems: "center", gap: { base: 2, sm: 4 } }),
  { display: "none", "@media": { "(min-width: 40rem)": { display: "flex" } } },
]);
export const desktopAuth = style({
  fontSize: vars.fontSizes.sm,
  placeSelf: "center",
});
