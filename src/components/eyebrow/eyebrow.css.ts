import { style } from "@vanilla-extract/css";

import { sprinkles } from "@/styles/sprinkles.css";
import { textStyles } from "@/styles/text-styles.css";

/**
 * The sentence a hero opens with. Type comes from the vocabulary; this only
 * fixes the colour, so placement and rhythm stay with the page.
 */
export const eyebrow = style([
  textStyles.eyebrow,
  sprinkles({ color: "text.secondary" }),
]);
