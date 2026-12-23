import { style } from "@vanilla-extract/css";

import { sprinkles } from "../../styles/sprinkles.css";
import { vars } from "../../styles/theme.css";

const { colors, spacing } = vars;

export const field = style({ border: "none", margin: 0, padding: 0 });
// Every face ships 700, so the label never substitutes; size and tracking set it apart from body.
export const label = style([
  sprinkles({
    color: "text.secondary",
    display: "block",
    fontSize: "xs",
    fontWeight: "heading",
  }),
  { letterSpacing: "0.025em" },
]);
export const input = style([
  sprinkles({
    borderColor: "border",
    borderRadius: "md",
    borderWidth: 1,
    boxShadow: "sm",
    display: "block",
    inlineSize: "full",
    paddingBlock: 2,
    transitionDuration: "normal",
  }),
  {
    marginBlockStart: spacing[1],
    paddingInline: spacing[3],
    transitionProperty:
      "color, background-color, border-color, text-decoration-color",
    ":focus": {
      borderColor: colors.brand,
      outline: `2px solid ${colors["brand.ring"]}`,
    },
    "@media": { "(min-width: 40rem)": { fontSize: vars.fontSizes.sm } },
  },
]);
export const fieldError = style([
  sprinkles({ color: "error", fontSize: "sm" }),
  { flex: "1" },
]);
export const formError = style([
  sprinkles({
    backgroundColor: "error.bg",
    borderRadius: "md",
    color: "error.text",
    fontSize: "sm",
  }),
  { padding: spacing[3] },
]);
