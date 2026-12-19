import { globalStyle, style } from "@vanilla-extract/css";
import * as marketing from "../../components/marketing/marketing.css";
import { sprinkles } from "../../styles/sprinkles.css";
import { vars } from "../../styles/theme.css";

const { colors, fontSizes, sizes, spacing } = vars;
const md = "(min-width: 48rem)";
const storySplit = "about-story (min-inline-size: 48rem)";
const layersSplit = "about-layers (min-inline-size: 52rem)";
const visionSplit = "about-vision (min-inline-size: 45rem)";

export const page = style({
  paddingBlockEnd: spacing[7],
  paddingBlockStart: "clamp(2.375rem, 4.8vw, 3.875rem)",
  "@media": { [md]: { paddingBlockEnd: 0 } },
});

export const heroSection = style({
  containerName: "about-story",
  containerType: "inline-size",
  minInlineSize: 0,
});

export const heroLayout = style([
  sprinkles({ display: "grid", minInlineSize: 0 }),
  {
    gridTemplateAreas: '"heading" "band" "story"',
    gridTemplateColumns: "minmax(0, 1fr)",
    rowGap: spacing[2],
    "@container": {
      [storySplit]: {
        alignItems: "start",
        columnGap: spacing[12],
        gridTemplateAreas: '"heading story" "band band"',
        gridTemplateColumns: "minmax(0, 1.45fr) minmax(18rem, 1fr)",
      },
    },
  },
]);

export const headingGroup = style({ gridArea: "heading", minInlineSize: 0 });
export const eyebrow = style([
  sprinkles({ color: "text.secondary", fontWeight: "semibold" }),
  {
    fontSize: 15,
    lineHeight: 1.4,
    marginBlockEnd: spacing[2.5],
    "@media": { [marketing.tabletDown]: { fontSize: fontSizes.sm } },
    "@container": { [storySplit]: { marginBlockEnd: spacing[4.5] } },
  },
]);

export const storyTitle = style([
  marketing.heading,
  {
    fontSize: "clamp(2.5rem, 6.4vw, 3.375rem)",
    "@media": {
      [marketing.mobile]: { fontSize: "clamp(2.0625rem, 9.2vw, 2.3125rem)" },
    },
    "@container": { [storySplit]: { fontSize: marketing.displaySize } },
  },
]);
globalStyle(`${storyTitle} > span`, {
  "@container": { [storySplit]: { display: "block" } },
});

export const story = style([
  sprinkles({ inlineSize: "full", minInlineSize: 0 }),
  {
    gridArea: "story",
    marginBlockStart: spacing[5],
    "@media": {
      [marketing.mobile]: {
        backgroundColor: colors["bg.surface"],
        marginBlockStart: `calc(-1 * ${spacing[6]})`,
        paddingBlockStart: spacing[5],
        position: "relative",
        zIndex: 2,
      },
    },
    "@container": {
      [storySplit]: {
        justifySelf: "stretch",
        marginBlockStart: 0,
        // Align the prose with the headline below the eyebrow and its gap.
        paddingBlockStart: "2.4375rem",
      },
    },
  },
]);
globalStyle(`${story} > p`, {
  color: colors["text.secondary"],
  fontSize: fontSizes.md,
  lineHeight: 1.6,
  "@container": { [storySplit]: { fontSize: fontSizes.lg, lineHeight: 1.55 } },
});
globalStyle(`${story} > p + p`, {
  marginBlockStart: spacing[4],
  "@container": { [storySplit]: { marginBlockStart: spacing[5] } },
});

export const bandFigure = style([
  sprinkles({ inlineSize: "full", minInlineSize: 0, position: "relative" }),
  {
    blockSize: "clamp(10rem, 21vw, 15.5rem)",
    gridArea: "band",
    marginBlockStart: spacing[5],
    "@media": {
      [marketing.mobile]: { aspectRatio: "354 / 274", blockSize: "auto" },
    },
  },
]);

// No copy in the cutouts here, so skip the home tablet jigsaw.
export const bandImage = style([
  marketing.image,
  {
    maskImage: "url(/masks/desktop.svg)",
    objectPosition: "center",
    "@media": { [marketing.mobile]: { maskImage: "url(/masks/cog.svg)" } },
  },
]);

export const pillarsSection = style({
  containerName: "about-layers",
  containerType: "inline-size",
  minInlineSize: 0,
  marginBlockStart: spacing[8],
  "@media": { [md]: { marginBlockStart: "3.25rem" } },
});

export const pillarsLayout = style([
  sprinkles({ display: "grid", minInlineSize: 0 }),
  {
    gridTemplateColumns: "minmax(0, 1fr)",
    rowGap: spacing[7],
    "@container": {
      [layersSplit]: {
        columnGap: spacing[7],
        gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
        rowGap: 0,
      },
    },
  },
]);

// The tick, title and top edge step down together across the wide grid.
const pillar = style({ minInlineSize: 0 });
globalStyle(`${pillar} > span`, {
  backgroundColor: colors["border.subtle"],
  blockSize: 1,
  display: "block",
  inlineSize: sizes[11],
  marginBlockEnd: spacing[3.5],
  "@container": { [layersSplit]: { marginBlockEnd: spacing[4] } },
});
globalStyle(`${pillar} h3`, {
  fontSize: "1.3125rem",
  fontWeight: vars.fontWeights.semibold,
  letterSpacing: "-0.014em",
  lineHeight: 1.18,
  "@container": {
    [layersSplit]: { letterSpacing: "-0.02em", lineHeight: 1.06 },
  },
});
globalStyle(`${pillar} p`, {
  color: colors["text.secondary"],
  fontSize: fontSizes.md,
  lineHeight: 1.62,
  marginBlockStart: spacing[2],
  "@container": { [layersSplit]: { marginBlockStart: spacing[3] } },
});

function steppedPillar(
  gridColumn: string,
  marginBlockStart: string,
  inlineSize: string,
  fontSize: string,
) {
  const column = style([
    pillar,
    {
      "@container": {
        [layersSplit]: { gridColumn, gridRow: "1", marginBlockStart },
      },
    },
  ]);
  globalStyle(`${column} > span`, {
    "@container": { [layersSplit]: { inlineSize } },
  });
  globalStyle(`${column} h3`, {
    "@container": { [layersSplit]: { fontSize } },
  });
  return column;
}

export const pillarFirst = steppedPillar(
  "1 / 5",
  spacing[0],
  sizes[24],
  fontSizes["4xl"],
);
export const pillarSecond = steppedPillar(
  "5 / 9",
  spacing[10],
  sizes[16],
  "2.0625rem",
);
export const pillarThird = steppedPillar(
  "9 / 13",
  spacing[20],
  sizes[10],
  fontSizes["3xl"],
);

// Bleed through the site container gutters, keeping the content aligned.
export const visionSection = style([
  sprinkles({
    backgroundColor: "bg.subtle",
    minInlineSize: 0,
    paddingInline: { base: 4, md: 6, lg: 8 },
  }),
  {
    containerName: "about-vision",
    containerType: "inline-size",
    marginBlockStart: spacing[8],
    marginInline: `calc(-1 * ${spacing[4]})`,
    "@media": {
      [md]: {
        marginBlockStart: "3.75rem",
        marginInline: `calc(-1 * ${spacing[6]})`,
      },
      "(min-width: 64rem)": { marginInline: `calc(-1 * ${spacing[8]})` },
    },
  },
]);

// Anchor heading and action at opposite ends of the wide left rail.
export const visionLayout = style([
  sprinkles({ display: "grid", minInlineSize: 0 }),
  {
    gridTemplateAreas: '"head" "body" "cta"',
    gridTemplateColumns: "minmax(0, 1fr)",
    paddingBlock: "1.875rem",
    rowGap: spacing[5],
    "@container": {
      [visionSplit]: {
        columnGap: spacing[10],
        gridTemplateAreas: '"head body" "cta body"',
        gridTemplateColumns: "13.5rem minmax(0, 1fr)",
        gridTemplateRows: "auto minmax(0, 1fr)",
        paddingBlock: spacing[14],
        rowGap: 0,
      },
    },
  },
]);

export const visionHeading = style([
  sprinkles({ alignSelf: "start", fontWeight: "bold" }),
  {
    fontSize: "1.5625rem",
    gridArea: "head",
    letterSpacing: "-0.018em",
    lineHeight: 1.1,
    "@container": {
      [visionSplit]: { fontSize: "clamp(2rem, 2.9vw, 2.375rem)" },
    },
  },
]);

export const visionBody = style({
  gridArea: "body",
  minInlineSize: 0,
  "@media": {
    "(min-width: 62.5rem)": {
      columnGap: spacing[10],
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    },
  },
});
globalStyle(`${visionBody} > p`, {
  color: colors["text.secondary"],
  fontSize: fontSizes.md,
  lineHeight: 1.76,
  "@container": { [visionSplit]: { fontSize: fontSizes.lg, lineHeight: 1.75 } },
});
globalStyle(`${visionBody} > p + p`, {
  marginBlockStart: spacing[4],
  "@container": { [visionSplit]: { marginBlockStart: 0 } },
});

export const cta = style([
  marketing.browse,
  {
    gap: spacing[2.5],
    gridArea: "cta",
    minBlockSize: 47,
    paddingInline: 17,
    whiteSpace: "nowrap",
    "@container": {
      [visionSplit]: {
        alignSelf: "end",
        gap: spacing[3],
        justifySelf: "start",
        minBlockSize: 52,
        paddingInline: spacing[5],
      },
    },
  },
]);
