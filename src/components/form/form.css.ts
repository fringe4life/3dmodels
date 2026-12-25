import { style } from "@vanilla-extract/css";

import { sprinkles } from "../../styles/sprinkles.css";
import { textStyles } from "../../styles/text-styles.css";
import { vars } from "../../styles/theme.css";

const { colors, spacing } = vars;

export const field = style({ border: "none", margin: 0, padding: 0 });
// Every face ships 700, so the label never substitutes; size and tracking set it apart from body.
export const label = style([
  textStyles.fieldLabel,
  sprinkles({ color: "text.secondary", display: "block" }),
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
  textStyles.meta,
  sprinkles({ color: "error" }),
  { flex: "1" },
]);
export const formError = style([
  textStyles.meta,
  sprinkles({
    backgroundColor: "error.bg",
    borderRadius: "md",
    color: "error.text",
  }),
  { padding: spacing[3] },
]);
