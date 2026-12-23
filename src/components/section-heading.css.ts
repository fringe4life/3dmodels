import { style } from "@vanilla-extract/css";

import { vars } from "@/styles/theme.css";

/**
 * Marketing section heading tier. Both home page rows (`Most liked`, the about
 * teaser) are siblings, so they share one size — page order carries priority,
 * not the type scale. Placement (grid area, measure) stays with the caller.
 */
export const sectionHeadingClassName = style({
  fontFamily: vars.fonts.display,
  fontSize: vars.fontSizes["2xl"],
  fontWeight: vars.fontWeights.semibold,
  lineHeight: "1.2",
  margin: 0,
});
