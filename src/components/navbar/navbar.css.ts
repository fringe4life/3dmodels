import { style } from "@vanilla-extract/css";
import { between, siteContainer } from "../../styles/layout.css";
import { sprinkles } from "../../styles/sprinkles.css";

export const navigation = style([
  between,
  siteContainer,
  sprinkles({ position: "relative" }),
  // The Panda offline indicator still queries this container by name.
  {
    "@layer": {
      utilities: { containerName: "navbar", containerType: "inline-size" },
    },
  },
]);

export const actions = sprinkles({
  alignItems: "center",
  display: "flex",
  gap: { base: 2, sm: 4 },
});
