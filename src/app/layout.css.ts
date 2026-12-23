import { style } from "@vanilla-extract/css";

import { siteContainer } from "../styles/layout.css";
import { sprinkles } from "../styles/sprinkles.css";

export const shell = style([
  sprinkles({
    blockSize: "full",
    display: "grid",
    minInlineSize: 0,
    rowGap: { md: 10 },
  }),
  {
    "@layer": {
      utilities: {
        gridTemplateColumns: "minmax(0, 1fr)",
        gridTemplateRows: "minmax(0, 1fr) auto",
        minBlockSize: "calc(100dvh - 4.6875rem)",
        "@supports": {
          "(animation-timeline: scroll())": {
            minBlockSize: "calc(100dvh - 4.8125rem)",
          },
        },
      },
    },
  },
]);
export const main = style([siteContainer, sprinkles({ blockSize: "full" })]);
