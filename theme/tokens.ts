import { defineTokens } from "@pandacss/dev";

import { easings, fonts } from "../src/styles/typography-motion";
export const tokens = defineTokens({
  blurs: {
    "2xs": { value: "2px" },
  },
  colors: {
    orangeAccent: { value: "oklch(71.85% 0.17 47.43)" },
    searchInput: { value: "oklch(48.91% 0 0)" },
  },
  easings: {
    glide: { value: easings.glide },
    inDramatic: { value: easings.inDramatic },
    outDramatic: { value: easings.outDramatic },
    smoothInOut: { value: easings.smoothInOut },
    soft: { value: easings.soft },
  },
  fonts: {
    display: { value: fonts.display },
    mono: { value: fonts.mono },
    sans: { value: fonts.sans },
    serif: { value: fonts.serif },
  },
  shadows: {
    modelCardHover: {
      value: [
        "0 1px 2px gray.200/20",
        "0 2px 4px black/20",
        "0 4px 8px black/10",
      ],
    },
  },
  sizes: {
    categoryWidthTablet: { value: "140px" },
  },
});
