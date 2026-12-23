import { style } from "@vanilla-extract/css";

import { vars } from "@/styles/theme.css";

export const backLinkSlot = style({
  blockSize: vars.sizes[8],
  marginBlockEnd: vars.spacing[4],
});
