# Contributing

Setup, commands and gates. The [README](./README.md) is the front door and [AGENTS.md](./AGENTS.md) routes every other topic; this file keeps only what a config, an ADR or a vendor doc does not say.

## Runtime

Next runs on Bun. An ad-hoc command is `bun --bun next <cmd>`; a bare `next` runs on Node. Bun renames its process title, so a serving process still shows `comm=node` — `readlink /proc/<pid>/exe` settles which runtime it is.

## Setup

`bun install` runs `prepare`, which generates the gitignored `styled-system/`; if a `@styled-system/*` import will not resolve, re-run `bunx panda build` ([DESIGN.md](./DESIGN.md)). Quickstart, database and seed: [README](./README.md).

Environment: [`.env.schema`](./.env.schema) declares every name and its resolver, and `.env` is a copy of it. Rules, typed access and codegen: [docs/VARLOCK.md](./docs/VARLOCK.md). A one-off CLI call takes the same wrapper the `db:*` scripts use: `varlock run -- bun x <cmd>`.

## Dev server

`bun run dev` is Turbopack on Bun. Renaming or deleting an export can leave an overlay — `Export X doesn't exist in target module` — naming an importer that no longer imports it, and it can outlive the edit by a compile or two. Confirm the file no longer mentions the symbol, run `bun run check` and `bun run type`, then reload.

## Commands and gates

Every script is in [`package.json`](./package.json). The pre-commit hook is [`lint-staged.config.ts`](./lint-staged.config.ts): Biome, types, React Doctor and tests on staged code, the dedupe and prod audit when `package.json` or `bun.lock` moves, and the docs gate — line caps plus link resolution — when either front door changes.

Two gates live outside the hook: `fallow audit` ([config](./.fallowrc.json)) before you commit, and the Cursor hooks in [`.cursor/hooks.json`](./.cursor/hooks.json), which fire after an edit and on stop. Workflow-level checks, required-check wiring and the Settings steps agents cannot click: [`.github/workflows/README.md`](./.github/workflows/README.md).

## Where the detail lives

Slots and Query versus DAL: [`GLOSSARY.md`](./GLOSSARY.md). Styling and the browser floor: [`DESIGN.md`](./DESIGN.md). Branded ids, categories, the auth-schema wrapper, the action error lane, cache scope and cursor paging: [`docs/adr/`](./docs/adr). Deploy settings: [`vercel.ts`](./vercel.ts).
