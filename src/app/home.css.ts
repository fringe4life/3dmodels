import { style } from "@vanilla-extract/css";

import * as marketing from "../components/marketing/marketing.css";
import { sprinkles } from "../styles/sprinkles.css";
import {
  mobile,
  tablet,
  tabletDown,
  textStyles,
} from "../styles/text-styles.css";
import { vars } from "../styles/theme.css";

const narrow = "(width < 22.5rem)";
const { colors, sizes, spacing } = vars;

export const pageSpacing = style({
  paddingBlockEnd: spacing[8],
  paddingBlockStart: "clamp(2.375rem, 5vw, 4rem)",
  "@media": {
    [tabletDown]: { paddingBlockStart: spacing[8] },
    [mobile]: { paddingBlockEnd: spacing[7], paddingBlockStart: spacing[6] },
  },
});

export const hero = style([
  sprinkles({ display: "grid", alignItems: "end" }),
  {
    columnGap: "clamp(2.125rem, 6vw, 5.125rem)",
    gridTemplateAreas: '"heading copy" "visual visual"',
    gridTemplateColumns: "minmax(0, 1.7fr) minmax(17rem, 0.75fr)",
    "@media": {
      [tabletDown]: {
        columnGap: 0,
        gridTemplateAreas: '"heading" "stage"',
        gridTemplateColumns: "minmax(0, 1fr)",
      },
      [mobile]: { gridTemplateAreas: '"eyebrow" "stage"' },
    },
  },
]);

export const headingGroup = style({
  gridArea: "heading",
  minInlineSize: 0,
  "@media": {
    [tabletDown]: { marginBlockEnd: spacing[4.5] },
    [mobile]: { display: "contents", marginBlockEnd: 0 },
  },
});

/** Placement only: type and colour belong to the eyebrow component. */
export const eyebrow = style({
  marginBlockEnd: 15,
  "@media": {
    [mobile]: {
      gridArea: "eyebrow",
      marginBlockEnd: spacing[2.5],
    },
  },
});

export const heroTitle = style([
  textStyles.hero,
  {
    maxInlineSize: "50rem",
    "@media": {
      [mobile]: {
        alignSelf: "start",
        gridArea: "stage",
        inlineSize: sizes.full,
        maxInlineSize: "none",
        zIndex: 1,
      },
    },
  },
]);

export const heroStage = style({
  display: "contents",
  gridArea: "stage",
  "@media": {
    [tabletDown]: {
      blockSize: 430,
      display: "grid",
      gridTemplateAreas: '"content"',
      gridTemplateColumns: "minmax(0, 1fr)",
      gridTemplateRows: "minmax(0, 1fr)",
      inlineSize: sizes.full,
      marginBlockStart: spacing[6],
      position: "relative",
    },
    [mobile]: { blockSize: 370, marginBlockStart: 0 },
    [narrow]: { blockSize: 460 },
  },
});

export const heroFigure = style([
  sprinkles({ inlineSize: "full", maxInlineSize: "8xl", position: "relative" }),
  {
    aspectRatio: "1200 / 392",
    gridArea: "visual",
    marginInline: "auto",
    "@media": {
      [tabletDown]: {
        aspectRatio: "auto",
        blockSize: sizes.full,
        gridArea: "content",
      },
    },
  },
]);

export const heroImage = style([
  marketing.image,
  {
    maskImage: "url(/masks/desktop.svg)",
    "@media": {
      [tabletDown]: { maskImage: "url(/masks/tablet.svg)" },
      [mobile]: { maskImage: "url(/masks/mobile.svg)" },
    },
  },
]);

export const heroCopy = style({
  gridArea: "copy",
  "@media": {
    [tabletDown]: { display: "contents" },
    [mobile]: {
      alignSelf: "start",
      backgroundColor: colors["bg.surface"],
      display: "block",
      gridArea: "content",
      inlineSize: "56%",
      marginBlockStart: 150,
      maxInlineSize: "13.375rem",
      paddingInlineEnd: spacing[2],
      zIndex: 1,
    },
    [narrow]: { inlineSize: "61%", maxInlineSize: "13.75rem" },
  },
});

export const description = style([
  textStyles.lede,
  sprinkles({ color: "text.secondary" }),
  {
    marginBlockEnd: spacing[5.5],
    "@media": {
      [tabletDown]: { marginInlineStart: "4%" },
      [tablet]: {
        alignSelf: "end",
        backgroundColor: colors["bg.surface"],
        gridArea: "content",
        inlineSize: "44%",
        justifySelf: "start",
        marginBlockEnd: 26,
        maxInlineSize: "22rem",
        paddingBlockEnd: spacing[2.5],
        paddingBlockStart: spacing[3],
        paddingInlineEnd: spacing[4.5],
        zIndex: 2,
      },
      [mobile]: {
        marginBlockEnd: spacing[3.5],
        zIndex: 1,
      },
    },
  },
]);

export const cta = style([
  marketing.browse,
  {
    gap: spacing[3],
    minBlockSize: 52,
    paddingInline: spacing[6],
    "@media": {
      [tablet]: {
        alignSelf: "start",
        gridArea: "content",
        justifySelf: "end",
        marginBlockStart: "7.75rem",
        marginInlineEnd: "4%",
        zIndex: 2,
      },
      [mobile]: {
        gap: spacing[2.5],
        minBlockSize: 47,
        paddingInline: 15,
        whiteSpace: "nowrap",
        zIndex: 1,
      },
    },
  },
]);

const teaserColumns = `minmax(${sizes[48]}, 0.8fr) minmax(0, 1.5fr)`;
export const aboutTeaser = style([
  sprinkles({ alignItems: "center", display: "grid", paddingBlockStart: 4 }),
  {
    borderBlockStart: `1px solid ${colors["border.subtle"]}`,
    columnGap: spacing[6],
    gridTemplateAreas: '"heading copy link"',
    gridTemplateColumns: `${teaserColumns} max-content`,
    marginBlockStart: "clamp(2rem, 4vw, 3rem)",
    "@media": {
      [tabletDown]: {
        gridTemplateAreas: '"heading copy" "heading link"',
        gridTemplateColumns: teaserColumns,
      },
      [mobile]: {
        columnGap: 0,
        gridTemplateAreas: '"heading" "copy" "link"',
        gridTemplateColumns: "minmax(0, 1fr)",
        marginBlockStart: spacing[6],
        rowGap: spacing[3],
      },
    },
  },
]);

export const aboutTeaserHeading = style({
  gridArea: "heading",
  maxInlineSize: sizes[72],
});
export const aboutTeaserCopy = style([
  textStyles.body,
  sprinkles({ color: "text.secondary" }),
  { gridArea: "copy", maxInlineSize: sizes["3xl"] },
]);
export const aboutTeaserLink = style({ gridArea: "link" });
