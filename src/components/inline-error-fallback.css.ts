import { style } from "@vanilla-extract/css";

import { sprinkles } from "../styles/sprinkles.css";

export const fallback = style([
  sprinkles({ display: "flex", gap: 4, paddingBlock: 4, paddingInline: 4 }),
  {
    alignItems: "center",
    "@media": {
      "(min-width: 48rem)": { alignItems: "start", flexDirection: "column" },
    },
  },
]);

export const message = sprinkles({ color: "text.prompt", fontSize: "sm" });
