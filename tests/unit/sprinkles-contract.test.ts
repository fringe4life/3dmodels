import { expect, test } from "bun:test";

import { endFileScope, setFileScope } from "@vanilla-extract/css/fileScope";

// Independent #272 allowlist. Compare names, never generated CSS or hashes.
// #443 removed `fontFamily`, `fontSize`, `fontWeight` and `lineHeight`: type comes
// from a role in `src/styles/text-styles.css.ts`, not from a utility.
const properties = [
  "alignItems",
  "alignSelf",
  "animationDuration",
  "animationTimingFunction",
  "backgroundColor",
  "blockSize",
  "borderColor",
  "borderRadius",
  "borderWidth",
  "boxShadow",
  "color",
  "columnGap",
  "display",
  "flexDirection",
  "flexGrow",
  "flexShrink",
  "flexWrap",
  "gap",
  "inlineSize",
  "inset",
  "insetBlock",
  "insetBlockEnd",
  "insetBlockStart",
  "insetInline",
  "insetInlineEnd",
  "insetInlineStart",
  "justifyContent",
  "justifySelf",
  "marginBlock",
  "marginBlockEnd",
  "marginBlockStart",
  "marginInline",
  "marginInlineEnd",
  "marginInlineStart",
  "maxBlockSize",
  "maxInlineSize",
  "minBlockSize",
  "minInlineSize",
  "opacity",
  "overflow",
  "paddingBlock",
  "paddingBlockEnd",
  "paddingBlockStart",
  "paddingInline",
  "paddingInlineEnd",
  "paddingInlineStart",
  "placeContent",
  "placeItems",
  "position",
  "rowGap",
  "transitionDuration",
  "transitionTimingFunction",
  "zIndex",
] as const;
const conditions = [
  "2xl",
  "base",
  "lg",
  "md",
  "mobile",
  "narrow",
  "sm",
  "tablet",
  "xl",
  "xs",
  "xxs",
] as const;

test("Sprinkles exposes exactly the approved properties and breakpoints", async () => {
  // Bun runs without the Next loader that normally scopes .css.ts files.
  setFileScope("src/styles/sprinkles.css.ts");
  try {
    const { sprinkles, conditionNames } =
      await import("@/styles/sprinkles.css");
    expect([...sprinkles.properties].sort()).toEqual(properties);
    expect([...conditionNames].sort()).toEqual(conditions);
  } finally {
    endFileScope();
  }
});
