import { globalStyle, style } from "@vanilla-extract/css";

import { MOBILE_NAVIGATION_ID } from "./constants";

import { between } from "../../styles/layout.css";
import { sprinkles } from "../../styles/sprinkles.css";
import { vars } from "../../styles/theme.css";
import { shell } from "./navbar.css";

const { colors, sizes, spacing } = vars;
const anchor = "--mobile-menu-trigger";
const ring = `2px solid ${colors["brand.ring"]}`;
const transition = sprinkles({
  transitionDuration: "normal",
  transitionTimingFunction: "soft",
});

export const trigger = style([
  transition,
  sprinkles({
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "bg.surface",
    borderColor: "border.strong",
    borderWidth: 1,
    borderRadius: "md",
    color: "text.primary",
  }),
  {
    display: "inline-flex",
    anchorName: anchor,
    blockSize: sizes[9],
    inlineSize: sizes[9],
    transitionProperty: "background-color, border-color, scale",
    ":active": { scale: "0.95" },
    ":focus-visible": { outline: ring, outlineOffset: spacing[2] },
    ":hover": {
      backgroundColor: colors["bg.muted"],
      borderColor: colors.brand,
    },
    "@media": { "(min-width: 40rem)": { display: "none" } },
  },
]);

export const glyph = style({
  display: "block",
  overflow: "visible",
  blockSize: sizes[5],
  inlineSize: sizes[5],
});
const motion = "(prefers-reduced-motion: no-preference)";
globalStyle(`${glyph} line`, {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeWidth: 1.9,
  transformBox: "fill-box",
  transformOrigin: "center",
  vectorEffect: "non-scaling-stroke",
  "@media": {
    [motion]: { transition: "transform 210ms cubic-bezier(.22,1,.36,1)" },
  },
});
globalStyle(`${glyph} [data-line=middle]`, {
  "@media": {
    [motion]: { transition: "transform 55ms cubic-bezier(.4,0,.2,1) 155ms" },
  },
});
const openGlyph = `${shell}:has(#${MOBILE_NAVIGATION_ID}:popover-open) ${glyph}`;
globalStyle(`${openGlyph} [data-line=top]`, {
  transform: "translateY(5px) rotate(45deg)",
});
globalStyle(`${openGlyph} [data-line=middle]`, {
  transform: "scaleX(0)",
  transitionDelay: "0ms",
});
globalStyle(`${openGlyph} [data-line=bottom]`, {
  transform: "translateY(-5px) rotate(-45deg)",
});

const closed = { opacity: 0, translate: "0 -10px" };
export const popover = style([
  transition,
  sprinkles({
    backgroundColor: "bg.surface",
    borderColor: "border.subtle",
    borderWidth: 1,
    boxShadow: "lg",
    position: "fixed",
    borderRadius: "lg",
  }),
  {
    ...closed,
    inlineSize: `calc(100% - ${spacing[4]})`,
    maxInlineSize: sizes.xs,
    insetBlockStart: "anchor(bottom)",
    insetInlineEnd: "anchor(right)",
    insetInlineStart: "auto",
    margin: 0,
    marginBlockStart: spacing[2],
    padding: 0,
    positionAnchor: anchor,
    transitionBehavior: "allow-discrete",
    transitionProperty: "opacity, translate, display, overlay",
    selectors: {
      "&::backdrop": {
        backgroundImage:
          "linear-gradient(to bottom, transparent 4.75rem, rgb(17 17 19 / 12%) 4.75rem)",
      },
      "&:popover-open": {
        opacity: 1,
        translate: "0 0",
        "@starting-style": closed,
      },
    },
  },
]);
const divider = `1px solid ${colors["border.subtle"]}`;
export const header = style({
  borderBlockEnd: divider,
  paddingBlock: spacing[3],
  paddingInline: spacing[4],
});
export const title = style([
  sprinkles({ color: "text.muted", fontSize: "xs", fontWeight: "semibold" }),
  { letterSpacing: "0.025em", textTransform: "uppercase" },
]);
export const list = style({
  display: "flex",
  flexDirection: "column",
  gap: spacing[1],
  padding: spacing[2],
});
export const authItem = style({
  borderBlockStart: divider,
  marginBlockStart: spacing[1],
  paddingBlockStart: spacing[1],
});

const link = style([
  transition,
  sprinkles({
    display: "flex",
    alignItems: "center",
    borderRadius: "md",
    fontWeight: "semibold",
  }),
  {
    gap: spacing[3],
    padding: spacing[3],
    ":hover": { backgroundColor: colors["bg.muted"] },
    ":focus-visible": {
      backgroundColor: colors["bg.muted"],
      outline: ring,
      outlineOffset: spacing[1],
    },
  },
]);
export const leading = style([link, { justifyContent: "flex-start" }]);
export const trailing = style([link, { justifyContent: "space-between" }]);
const smallIcon = { blockSize: sizes[4], inlineSize: sizes[4] };
export const externalIcon = style({
  ...smallIcon,
  color: colors["text.muted"],
  flexShrink: 0,
});
export const signInIcon = style({
  ...smallIcon,
  color: colors["text.secondary"],
});
export const badge = style([
  sprinkles({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    backgroundColor: "bg.muted",
    borderRadius: "full",
  }),
  { blockSize: sizes[7], inlineSize: sizes[7] },
]);
export const account = style([
  between,
  { gap: spacing[2], padding: spacing[3] },
]);
export const accountLabel = sprinkles({
  color: "text.secondary",
  fontSize: "sm",
  fontWeight: "semibold",
});
