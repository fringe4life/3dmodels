import { createSprinkles, defineProperties } from "@vanilla-extract/sprinkles";

import { vars } from "./theme.css";

// Sprinkles emits every combination. Only multiply the responsive choices
// needed by the shell, not the entire theme, by all ten breakpoints.
const responsive = defineProperties({
  "@layer": "utilities",
  conditions: {
    base: {},
    xxs: { "@media": "(min-width: 20rem)" },
    narrow: { "@media": "(min-width: 22.5rem)" },
    xs: { "@media": "(min-width: 30rem)" },
    mobile: { "@media": "(min-width: 35rem)" },
    sm: { "@media": "(min-width: 40rem)" },
    md: { "@media": "(min-width: 48rem)" },
    tablet: { "@media": "(min-width: 62.5rem)" },
    lg: { "@media": "(min-width: 64rem)" },
    xl: { "@media": "(min-width: 80rem)" },
    "2xl": { "@media": "(min-width: 96rem)" },
  },
  defaultCondition: "base",
  properties: {
    gap: { 2: vars.spacing[2], 4: vars.spacing[4] },
    paddingInline: {
      4: vars.spacing[4],
      6: vars.spacing[6],
      8: vars.spacing[8],
    },
    rowGap: { 10: vars.spacing[10] },
  },
});

const spacing = { 0: vars.spacing[0], 2: vars.spacing[2], 4: vars.spacing[4] };
const size = { 0: vars.sizes[0], full: vars.sizes.full };
const alignment = ["start", "center", "end", "stretch"] as const;
const layout = defineProperties({
  "@layer": "utilities",
  properties: {
    display: ["none", "block", "flex", "inline-flex", "grid"],
    flexDirection: ["row", "column", "row-reverse", "column-reverse"],
    flexWrap: ["wrap", "nowrap"],
    flexGrow: [0, 1],
    flexShrink: [0, 1],
    alignItems: alignment,
    justifyContent: [...alignment, "space-between"],
    alignSelf: alignment,
    justifySelf: alignment,
    placeItems: alignment,
    placeContent: alignment,
    columnGap: spacing,
    paddingBlock: spacing,
    paddingBlockStart: spacing,
    paddingBlockEnd: spacing,
    paddingInlineStart: spacing,
    paddingInlineEnd: spacing,
    marginBlock: spacing,
    marginInline: spacing,
    marginBlockStart: spacing,
    marginBlockEnd: spacing,
    marginInlineStart: spacing,
    marginInlineEnd: spacing,
    blockSize: size,
    inlineSize: size,
    minBlockSize: size,
    minInlineSize: size,
    maxBlockSize: size,
    maxInlineSize: { ...size, "8xl": vars.sizes["8xl"] },
    position: ["static", "relative", "absolute", "sticky", "fixed"],
    inset: spacing,
    insetBlock: spacing,
    insetInline: spacing,
    insetBlockStart: spacing,
    insetBlockEnd: spacing,
    insetInlineStart: spacing,
    insetInlineEnd: spacing,
    zIndex: [-1, 0, 1, 5, 10, 20],
    color: vars.colors,
    backgroundColor: vars.colors,
    borderColor: vars.colors,
    borderWidth: { 0: "0", 1: "1px", 2: "2px" },
    // No typography here: `src/styles/text-styles.css.ts` owns every face, size,
    // weight, leading and tracking (#443). A role is not a utility applied
    // piecemeal, and the allowlist in `tests/unit/sprinkles-contract.test.ts`
    // fails if one of these four returns.
    borderRadius: vars.radii,
    boxShadow: vars.shadows,
    opacity: [0, 0.5, 1],
    overflow: ["visible", "hidden", "clip", "scroll"],
    transitionDuration: vars.durations,
    animationDuration: vars.durations,
    transitionTimingFunction: vars.easings,
    animationTimingFunction: vars.easings,
  },
});

export const sprinkles = createSprinkles(layout, responsive);
export const { conditionNames } = responsive.conditions;
