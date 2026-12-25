import type { Configuration } from "lint-staged";

/**
 * Once per commit when the lockfile or manifest is staged (not per file).
 *
 * Heal before asserting. `bun dedupe` re-resolves each range onto a version
 * already in `bun.lock`, never fetches, and never edits `package.json`
 * (bun.com/docs/pm/cli/dedupe), so the commit lands deduped instead of failing
 * with a command the author has to remember to run (#347). `bun install` goes
 * first because dedupe refuses a lockfile that lags the manifest.
 *
 * `deps:check` stays as the assertion: dedupe's `--check` is 5ms over this
 * lockfile and names the versions if the heal left any, and the audit keeps
 * its own flags in `package.json` where CI can reuse them.
 *
 * The audit does not heal. `bun audit fix` can rewrite `package.json` when an
 * exact pin has to move, ignores `--prod` (it still walks the dev tree), and
 * exits 0 when it fixes 0 of N — so a failure here is a decision (pin an
 * override, or accept), not a chore.
 */
const lockfileChecks = () => [
  "bun install",
  "bun dedupe",
  "bun run deps:check",
];

/**
 * Env types are generated from .env.schema; keep them in the same commit.
 * Staged explicitly: if an editor hook already regenerated `src/env.d.ts`, the
 * task changes nothing and lint-staged would otherwise leave the old file in
 * the index while the schema moves on.
 */
const envTypegen = () => ["bun run env:typegen", "git add src/env.d.ts"];

/** Front doors stay front doors: line caps, markers and links (#288). */
const readmeChecks = () => ["bun run readme:check"];

/**
 * DESIGN.md stays a pointer sheet: a line cap, and every pointer it names must
 * still exist, so the sheet cannot rot into a copy of the code.
 */
const designChecks = () => ["bun run design:check"];

/**
 * A superseded decision must not read as current (#316): every ADR carries a
 * `status`, and a superseded one points at the accepted ADR that replaced it.
 */
const adrChecks = () => ["bun run adr:check"];

/**
 * The blueprint's naming rules, executable (#305): slots versus sub-features,
 * the queries/dal viewer line, shared code reaching into a feature, and the
 * action error lane — plus component specs mocking `src/lib` by string (#362).
 * Function form because the check walks the tree — a per-file run would report
 * the same thing once per file.
 */
const featureChecks = () => ["bun run features:check"];

/**
 * Owned skill paths stay the gitignore allow-list (#364). Function form
 * because the check reads the index, not the staged file.
 */
const skillChecks = () => ["bun run skills:check"];

const config = {
  // Heal, then assert: dedupe + prod moderate+ audit when the graph may move.
  // `--prod` skips devDependency-only trees (lint tools do not ship).
  // Bun severity name is `moderate` (npm-style), not "medium".
  // One brace glob so staging both files still runs deps:check once.
  "{package.json,bun.lock}": lockfileChecks,
  // Schema edits regenerate the tracked src/env.d.ts and stage it too.
  ".env.schema": envTypegen,
  // One brace glob so staging several front doors still runs the gate once.
  "{README.md,CONTRIBUTING.md,AGENTS.md}": readmeChecks,
  // The pointer sheet's own gate: line cap and live pointers.
  "DESIGN.md": designChecks,
  // ADR frontmatter: once per commit, not once per file.
  "docs/adr/*.md": adrChecks,
  // Structure rules travel with the trees they constrain.
  "{src/features/**,src/components/**,src/lib/**,tests/components/**}":
    featureChecks,
  "{.gitignore,.agents/skills/**,skills-lock.json}": skillChecks,
  "*.{js,jsx,ts,tsx,json,jsonc,css,scss,md,mdx}": ["bun fix"],
  // Function form = once per commit (not once per file). --staged = git index only.
  "*.{ts,tsx}": () => [
    "bun run type",
    "bun x fallow audit --staged",
    "bun run react-doctor:staged",
    "bun run test",
  ],
} satisfies Configuration;

export default config;
