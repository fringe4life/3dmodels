import { style } from "@vanilla-extract/css";

import { sprinkles } from "../styles/sprinkles.css";
import { textStyles } from "../styles/text-styles.css";
import { vars } from "../styles/theme.css";

export const sectionLink = style([
  textStyles.action,
  sprinkles({
    alignItems: "center",
    color: "text.primary",
    display: "inline-flex",
    gap: 2,
  }),
  {
    inlineSize: vars.sizes.fit,
    minBlockSize: vars.sizes[11],
    textDecoration: "underline",
    textDecorationColor: vars.colors.brand,
    textUnderlineOffset: "4px",
    whiteSpace: "nowrap",
    ":focus-visible": {
      outline: `3px solid ${vars.colors["brand.ring"]}`,
      outlineOffset: vars.spacing[1],
    },
    ":hover": { color: vars.colors.brand },
  },
]);
