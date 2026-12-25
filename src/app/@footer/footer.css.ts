import { style } from "@vanilla-extract/css";

import { siteContainer } from "../../styles/layout.css";
import { sprinkles } from "../../styles/sprinkles.css";
import { textStyles } from "../../styles/text-styles.css";
import { vars } from "../../styles/theme.css";

const { colors, spacing, fontSizes } = vars;
const tablet = "(width < 62.5rem)";
const mobile = "(width < 35rem)";

export const footer = style([
  sprinkles({
    backgroundColor: "bg.subtle",
    color: "text.secondary",
    minInlineSize: 0,
  }),
  { borderBlockStart: `1px solid ${colors["border.subtle"]}` },
]);
export const inner = style([
  siteContainer,
  {
    alignItems: "center",
    display: "grid",
    columnGap: spacing[5],
    gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",
    minBlockSize: "5.5rem",
    "@media": {
      [tablet]: {
        display: "flex",
        justifyContent: "space-between",
        minBlockSize: "4.875rem",
      },
      [mobile]: {
        flexWrap: "wrap",
        gap: spacing[3],
        minBlockSize: "auto",
        paddingBlock: spacing[4],
      },
    },
  },
]);
export const logo = style({
  blockSize: "auto",
  display: "block",
  inlineSize: 142,
  "@media": { [tablet]: { inlineSize: 125 }, [mobile]: { inlineSize: 116 } },
});
export const navigation = style({
  gridColumn: 2,
  justifySelf: "center",
  "@media": { [mobile]: { inlineSize: vars.sizes.full, order: 3 } },
});
export const links = style({
  display: "flex",
  alignItems: "center",
  gap: 30,
  listStyle: "none",
  "@media": { [tablet]: { gap: spacing[4.5] }, [mobile]: { gap: spacing[5] } },
});
const label = style({
  whiteSpace: "nowrap",
  fontSize: fontSizes.sm,
  "@media": { [mobile]: { fontSize: fontSizes.xs } },
});
export const link = style([
  label,
  textStyles.action,
  sprinkles({
    display: "inline-flex",
    alignItems: "center",
  }),
  {
    color: colors["text.secondary"],
    minBlockSize: vars.sizes[11],
    ":focus-visible": {
      outline: `3px solid ${colors["brand.ring"]}`,
      outlineOffset: spacing[1],
    },
    ":hover": {
      color: colors["text.primary"],
      textDecoration: "underline",
      textDecorationColor: colors.brand,
      textUnderlineOffset: 5,
    },
  },
]);
export const copyright = style([
  label,
  { color: colors["text.muted"], justifySelf: "end", margin: 0 },
]);
