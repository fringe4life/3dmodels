import { style } from "@vanilla-extract/css";

import { textStyles } from "@/styles/text-styles.css";
import { vars } from "@/styles/theme.css";

export const pill = style([
  textStyles.meta,
  {
    backgroundColor: "transparent",
    borderColor: vars.colors["border.pill"],
    borderRadius: vars.radii.full,
    borderWidth: 1,
    color: vars.colors["text.pill"],
    display: "inline-block",
    paddingBlock: vars.spacing[1],
    paddingInline: vars.spacing[3],
    whiteSpace: "nowrap",
  },
]);
