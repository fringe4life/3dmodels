---
status: accepted
---

# Fallow owns unused files; React Doctor does not

Fallow's `audit` is the unused-file, unused-export, and unused-dependency gate. React Doctor's extra maintainability pipeline (`deadCode`, default on) walks the same graph with its own include list. Copying Fallow's `ignorePatterns` into `doctor.config.ts` would keep two lists in step. `deadCode: false` is the off switch for that pipeline. The property is deprecated (`typescript/no-deprecated`) because unused-* rules now live in React Doctor as opt-in Maintainability checks — they stay at their default off, and the deprecated flag is left with an `oxlint-disable` that names this ADR.

`ignore.files` in `doctor.config.ts` is only for React Doctor rules that still run (Playwright report trees tripping insecure-crypto, and the two rule overrides). It is not a second dead-code allowlist.

House import bans (uuidv7, relative `@/db`, `tryCatch` in actions, `@/lib` in component specs) live in `oxlint.config.ts` (ADR-0010). ADR-0004's consequences still name `biome.json` because that file is the record of the decision, not a live index. ADR-0005's generator still formats; the formatter is `bun fmt`.

## Considered Options

- **Turn off the Maintainability category.** Also drops `duplicate-jsx-subtree`, which is not unused-file work.
- **Enable React Doctor `unused-file` and duplicate Fallow ignores.** Two tools, one list copied. Drift is the failure mode.
- **Leave `deadCode` at its default.** React Doctor walks files Fallow already ignores, and the deprecated flag is the only documented off switch.

## Consequences

- `doctor.config.ts` sets `deadCode: false`.
- CI and lint-staged still run Fallow and React Doctor as separate workflows.
- A new unused file is a Fallow finding, not a React Doctor one.

**Revisit when:** React Doctor exposes a non-deprecated flag that skips only the unused-file pipeline, or Fallow is no longer the merge gate for dead code.
