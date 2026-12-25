import { style } from "@vanilla-extract/css";

import { sprinkles } from "../../styles/sprinkles.css";
import { textStyles } from "../../styles/text-styles.css";
import { vars } from "../../styles/theme.css";

export const container = style([
  sprinkles({
    display: "grid",
    marginInline: 4,
    paddingBlock: 4,
    paddingInline: 4,
    placeItems: "center",
  }),
  { minBlockSize: "60vh" },
]);

export const content = style([
  sprinkles({ display: "grid", minInlineSize: 0 }),
  {
    gap: vars.spacing[6],
    maxInlineSize: vars.sizes["2xl"],
    textAlign: "center",
  },
]);

export const intro = sprinkles({ display: "grid", gap: 2 });
export const heading = style([
  textStyles.pageTitle,
  sprinkles({ color: "error" }),
  {
    fontSize: vars.fontSizes["4xl"],
    "@media": { "(min-width: 40rem)": { fontSize: vars.fontSizes["5xl"] } },
  },
]);

export const subheading = style([
  textStyles.body,
  sprinkles({ color: "text.prompt" }),
  { fontSize: vars.fontSizes.lg, overflowWrap: "anywhere" },
]);

export const suggestions = style([
  sprinkles({
    backgroundColor: "bg.surface",
    borderColor: "border.subtle",
    borderRadius: "lg",
    display: "grid",
    gap: 4,
  }),
  { padding: vars.spacing[6], textAlign: "left" },
]);

export const title = textStyles.pageTitle;
export const list = sprinkles({
  color: "text.prompt",
  display: "grid",
  gap: 2,
});
export const item = sprinkles({ alignItems: "start", display: "flex", gap: 2 });
export const bullet = style({ marginBlockStart: vars.spacing[1] });

export const actions = style([
  sprinkles({ display: "flex", gap: 2 }),
  {
    flexDirection: "column",
    "@media": {
      "(min-width: 40rem)": { justifyContent: "center" },
      "(min-width: 48rem)": { flexDirection: "row" },
    },
  },
]);
