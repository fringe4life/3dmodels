import { style } from "@vanilla-extract/css";

import { sprinkles } from "@/styles/sprinkles.css";
import { textStyles } from "@/styles/text-styles.css";
import { vars } from "@/styles/theme.css";

const { colors, sizes, spacing } = vars;

/**
 * A centred block in the content column: an outline mark, one sentence of
 * explanation and the way out of the state.
 *
 * This is not `UnsuccessfulState`. That one is an error lane — error-coloured
 * heading, a recovery checklist — and an empty collection is not a failure
 * (#148). A first-time empty list and a search miss share this treatment; only
 * the copy and the actions differ.
 */
export const state = style({
  alignItems: "center",
  containerName: "liked-state",
  containerType: "inline-size",
  display: "flex",
  flexDirection: "column",
  gap: spacing[4],
  justifyContent: "center",
  minBlockSize: sizes[96],
  paddingBlock: spacing[16],
  paddingInline: spacing[4],
  textAlign: "center",
});

/** The same block when it stands in for a whole route (401/403 fallbacks). */
export const area = style({
  marginInline: "auto",
  maxInlineSize: sizes["2xl"],
  paddingBlock: spacing[16],
  paddingInline: spacing[4],
  "@media": { "(min-width: 48rem)": { paddingInline: spacing[8] } },
});

export const badge = style([
  sprinkles({
    alignItems: "center",
    backgroundColor: "bg.muted",
    borderRadius: "full",
    display: "flex",
    justifyContent: "center",
  }),
  { blockSize: sizes[14], inlineSize: sizes[14] },
]);

const iconSize = { blockSize: sizes[6], inlineSize: sizes[6] };

/** A heart: the mark of the collection, so the liked colour is the accent. */
export const iconHeart = style([iconSize, { color: colors.like }]);
/** Any other mark on the same badge, in running-UI grey. */
export const iconMuted = style([iconSize, { color: colors["text.muted"] }]);
/** A glyph inside a button label. */
export const iconAction = style({ blockSize: sizes[4], inlineSize: sizes[4] });

export const heading = style([
  textStyles.sectionHeading,
  { color: colors["text.primary"] },
]);

export const description = style([
  textStyles.meta,
  { color: colors["text.secondary"], maxInlineSize: sizes.sm },
]);

export const actions = style([
  sprinkles({
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: 2,
    justifyContent: "center",
  }),
]);
