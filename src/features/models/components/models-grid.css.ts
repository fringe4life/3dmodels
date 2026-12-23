import { style } from "@vanilla-extract/css";

import { sprinkles } from "@/styles/sprinkles.css";
import { vars } from "@/styles/theme.css";

const { sizes, spacing } = vars;
const lg = "(min-width: 64rem)";

export const listing = style([
  sprinkles({ display: "grid", gap: 2 }),
  { gridAutoRows: "min-content" },
]);
export const header = style({
  display: "grid",
  gridAutoRows: "min-content",
  rowGap: spacing[4],
});
export const results = style([header, { alignContent: "space-between" }]);
export const empty = style({
  color: vars.colors["text.muted"],
  fontSize: vars.fontSizes.sm,
  fontStyle: "italic",
  paddingInlineEnd: spacing[1],
  textAlign: "right",
});

export const headerSkeleton = style({ paddingBlockStart: spacing[8] });
export const searchSlot = style({
  blockSize: sizes[10],
  inlineSize: sizes.full,
  position: "relative",
  "@media": { "(min-width: 48rem)": { maxInlineSize: sizes.xl } },
});
export const search = style([searchSlot, sprinkles({ paddingInline: 4 })]);
export const toolbar = style({
  alignItems: "flex-start",
  display: "flex",
  flexDirection: "column",
  gap: spacing[4],
  justifyContent: "space-between",
  marginBlockEnd: spacing[8],
  "@media": { [lg]: { alignItems: "center", flexDirection: "row" } },
});
export const title = style({
  fontSize: vars.fontSizes.xl,
  fontWeight: vars.fontWeights.heading,
  "@media": { [lg]: { fontSize: vars.fontSizes["3xl"] } },
});
export const titleSkeleton = style({
  blockSize: sizes[11],
  inlineSize: "66.666667%",
  maxInlineSize: sizes[40],
  borderRadius: vars.radii.sm,
});

export const sortRow = sprinkles({ display: "flex", flexWrap: "wrap", gap: 2 });
export const sortControls = style([
  sortRow,
  { border: "none", margin: 0, minInlineSize: 0, padding: 0 },
]);
export const sortFocus = style({
  ":focus-visible": { outlineOffset: 2 },
});
const pill = style({ blockSize: sizes[7], borderRadius: vars.radii.full });
export const shortPill = style([pill, { inlineSize: sizes[12] }]);
export const longPill = style([pill, { inlineSize: sizes[20] }]);
export const mediumPill = style([pill, { inlineSize: sizes[16] }]);

export const gridWrapper = style({ paddingBlockEnd: spacing[8] });
export const modelsGrid = style({
  containerName: "models-grid",
  containerType: "inline-size",
  display: "grid",
  columnGap: spacing[6],
  gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${sizes.xs}), 1fr))`,
  rowGap: 0,
});
