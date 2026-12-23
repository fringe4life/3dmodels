import { defineConfig } from "ultracite/bun";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
  ...ultracite,
  ignorePatterns: [
    ...ultracite.ignorePatterns,
    "drizzle",
    "src/env.d.ts",
    "fallow-viz.html",
  ],
});
