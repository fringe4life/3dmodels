import { style } from "@vanilla-extract/css";

import { textStyles } from "@/styles/text-styles.css";
import { vars } from "@/styles/theme.css";

const { colors, spacing } = vars;

/**
 * The heading line: the listing title and its figure. Baseline, not centre —
 * the count sits on the title's own baseline, the way a page number would.
 */
export const titleRow = style({
  alignItems: "baseline",
  display: "flex",
  flexWrap: "wrap",
  gap: spacing[2],
});

/** The total beside the title. A figure, in the face figures use. */
export const titleCount = style([
  textStyles.figure,
  { color: colors["text.muted"] },
]);
