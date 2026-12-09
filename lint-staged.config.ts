import type { Configuration } from "lint-staged";

/** Once per commit when the lockfile or manifest is staged (not per file). */
const lockfileChecks = () => ["bun run deps:check"];

/** Env types are generated from .env.schema; keep them in the same commit. */
const envTypegen = () => ["bun run env:typegen"];

/** Front door stays a front door: line cap, markers and links (#288). */
const readmeChecks = () => ["bun run readme:check"];

const config = {
  // Dedupe + prod moderate+ audit when dependency graph may change.
  // `--prod` skips devDependency-only trees (lint tools do not ship).
  // Bun severity name is `moderate` (npm-style), not "medium".
  // One brace glob so staging both files still runs deps:check once.
  "{package.json,bun.lock}": lockfileChecks,
  // Schema edits regenerate the tracked src/env.d.ts and stage it too.
  ".env.schema": envTypegen,
  // One brace glob so staging both files still runs the gate once.
  "{README.md,CONTRIBUTING.md}": readmeChecks,
  "*.{js,jsx,ts,tsx,json,jsonc,css,scss,md,mdx}": ["bun fix"],
  // Function form = once per commit (not once per file). --staged = git index only.
  "*.{ts,tsx}": () => [
    "bun run type",
    "bun run react-doctor:staged",
    "bun run test",
  ],
} satisfies Configuration;

export default config;
