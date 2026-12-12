# Contributing

Setup, commands and conventions for working on this repo. The [README](./README.md) is the front door; styling policy is [DESIGN.md](./DESIGN.md), domain vocabulary is [GLOSSARY.md](./GLOSSARY.md), and the docs map for coding agents is [AGENTS.md](./AGENTS.md).

## Local setup

1. **Bun 1.4.0 or newer** (`engines.bun`). `dev`, `build`, `start` and `next:analyze` all run Next on Bun, and CI provisions Bun rather than Node for them ([#334](https://github.com/fringe4life/3dmodels/issues/334)). For an ad-hoc Next command use `bun --bun next <cmd>` — a bare `next` runs on Node. The server process still reports `comm=node` under Bun, because Bun renames its process title; `readlink /proc/<pid>/exe` is what settles which runtime is actually serving. Node 22 is provisioned only for the Lighthouse harness (`perf:lighthouse`), because `lighthouse@13` needs >= 22.19. [`bunfig.toml`](./bunfig.toml) holds `minimumReleaseAge` (3 days) with excludes for `next`, `@next/playwright`, `@next/swc*` and `@next/safe-image-optimization*`.
2. **Clone and install**

   ```bash
   git clone <repository-url>
   cd 3dmodels
   bun install
   ```

   `prepare` runs `panda build` — which generates the gitignored `styled-system/` that `@styled-system/*` imports need — and installs Husky. Re-run the codegen alone with `bunx panda build`.

3. **Environment.** [`.env.schema`](./.env.schema) is the source of truth (Varlock). Copy it to `.env` and fill the values, or use literal strings in place of `bitwarden("…")` UUIDs for local work. Names: `NEXT_PUBLIC_SITE_URL`, `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `TURSO_DATABASE_URL`, `TURSO_DATABASE_AUTH`. `bun run env:typegen` regenerates `src/env.d.ts` after a schema change (lint-staged does it when `.env.schema` is staged); typed access is `import { ENV } from "varlock/env"`. Tests read the committed `.env.test` fixtures, and `bunfig.toml` sets `env = false` so Varlock owns `.env*` resolution. Detail: [docs/VARLOCK.md](./docs/VARLOCK.md).
4. **Database**

   ```bash
   bun run db:push    # or db:generate + db:migrate
   bun run db:seed    # needs existing users; wipes models and likes
   ```

   The `db:*` scripts run under `varlock run --` so Drizzle receives resolved env. A one-off CLI call follows the same pattern: `varlock run -- bun x drizzle-kit push`.
5. **Dev server.** `bun run dev`, then <http://localhost:3000>. Renaming or deleting an export while it runs leaves a Turbopack overlay (`Export X doesn't exist in target module`) naming the importer, which can outlive the import by a compile or two: check that the file no longer mentions the symbol, confirm `bun run check` and `bun run type` are clean, then reload.

## Commands

Every script is in [`package.json`](./package.json). The ones used day to day:

| Command                                   | Does                                        |
| ----------------------------------------- | ------------------------------------------- |
| `bun run dev`                             | Next dev on Turbopack, on Bun               |
| `bun run build` / `bun run start`         | Production build on Bun / serve on Bun      |
| `bun run test`                            | Bun test suite against `.env.test`          |
| `bun run test:e2e`                        | Playwright suite                            |
| `bun run check` / `bun run fix`           | Biome via Ultracite                         |
| `bun run type`                            | `next typegen`, then `tsc`                  |
| `bun run db:generate` … `bun run db:seed` | Drizzle migrations, push, seed, studio      |
| `bun run readme:check`                    | README line cap, markers and relative links |

## Before you commit

Husky plus lint-staged ([`lint-staged.config.ts`](./lint-staged.config.ts)) run on staged files:

- `bun fix` for code, JSON and CSS.
- `bun run type`, `bun run react-doctor:staged` and `bun run test` for TS/TSX.
- `bun run deps:check` when `package.json` or `bun.lock` is staged. Run `bun dedupe` before committing a dependency change.
- `bun run readme:check` for `README.md` and `CONTRIBUTING.md`.

Two other gates run outside the hook: [Fallow](./.fallowrc.json) (`.fallowrc.json` sets `boundaries.preset: "bulletproof"`, health thresholds, and `unused-dependencies` / `prop-drilling` / `thin-wrapper` / `duplicate-prop-shape` at `error`) is run with `fallow audit` before commit and on PRs, and the Cursor agent hooks in `.cursor/hooks.json` run Ultracite plus affected tests after an edit and the full fix, audit and suite on stop.

CI is per-workflow rather than one lane: [`.github/workflows/README.md`](./.github/workflows/README.md) lists each job and what it proves, including the migration gates. A new or changed workflow needs its actions pinned in `actions.lock` (`gh actions-lock`).

## Conventions

- Feature modules: `src/features/<domain>/` keeps its components, queries, DAL, actions, hooks and utils together. Every folder inside a feature is either one of those slots or a sub-feature (`models/likes` is the only one); anything else is a file in a slot. Shared UI is `src/components`; the session kernel, next-safe-action clients and cursor-pagination kit are `src/lib`; Drizzle schema, branded ids and seed data are `src/db`.
- Styling is Panda CSS through `@styled-system/*`; tokens, semantic roles, conditions and patterns live in `theme/`. Policy and browser floor: [DESIGN.md](./DESIGN.md).
- Server actions use the clients in [`src/lib/safe-action.ts`](./src/lib/safe-action.ts) with Valibot input schemas; `formDataInput` maps a `<form>` onto an object schema, and the client hooks are `useStateAction` and `useOptimisticStateAction`.
- Ids are Valibot brands: schemas in [`src/db/brand-schemas.ts`](./src/db/brand-schemas.ts) and [`src/db/categories.ts`](./src/db/categories.ts), the inferred aliases (`CategorySlug`, `ModelId`, `ModelSlug`, `UserId`) in [`src/db/types.ts`](./src/db/types.ts), and one mint or guard per file under `src/db/utils/`. A cast to a brand is legal only inside those mints; [ADR-0006](./docs/adr/0006-a-brand-arrives-by-parse-or-a-named-mint.md) records which mint parses and which asserts. `isModelSlug` is the schema alone — its regex is pinned against `slugify` idempotency by `tests/unit/db/model-slug.spec.ts`, so the guard never calls `slugify` and is not `server-only`.
- Reads (`queries/`, `dal/`) go through `tryCatch` and return a degraded value — an empty list, a default flag. Actions throw: `handleServerError` in [`src/lib/safe-action.ts`](./src/lib/safe-action.ts) is the only place an error becomes client text, and the only place it is logged ([ADR-0004](./docs/adr/0004-action-errors-have-one-lane.md)). Listing reads combine the Next cache signal with a timeout via [`src/utils/with-abort.ts`](./src/utils/with-abort.ts).
- Add a token instead of a raw colour or an off-scale spacing value.

## Data and deployment

- **New model**: add it to [`src/db/seed-data/models.ts`](./src/db/seed-data/models.ts) (`userId` and `likes` are omitted), then `bun run db:seed`.
- **New category**: add the slug to [`src/db/categories.ts`](./src/db/categories.ts), then `db:generate` + `db:migrate` (or `db:push`) and `db:seed`.
- **Auth schema**: [`src/db/schema/auth.ts`](./src/db/schema/auth.ts) is generated by `bun run auth:generate` from [`src/lib/auth.cli.config.ts`](./src/lib/auth.cli.config.ts). That script runs the `auth` devDependency through [`scripts/auth/generate.mjs`](./scripts/auth/generate.mjs), which writes to a scratch file under `.tmp/`, formats it, re-applies the `UserId` brands the committed schema names, and drops the generated `authRelations` part, because relations are hand-written in [`src/db/schema/relations.ts`](./src/db/schema/relations.ts) with the app tables ([ADR-0005](./docs/adr/0005-generated-auth-schema-goes-through-a-wrapper.md)). Better Auth's generator has no hook for any of that, so a bare `auth generate` drops the brands. `auth` and `better-auth` are one Dependabot group: the CLI generates against the installed runtime. Edit the CLI config and regenerate, then `db:generate` / `db:migrate`; never hand-edit the file. Runtime config is [`src/lib/auth/index.ts`](./src/lib/auth/index.ts) (`server-only`); the CLI config must not be imported from app code. One `emailSchema` and one `passwordSchema` serve both auth forms — do not add per-form variants, because Better Auth validates the email itself and a second, looser pre-check buys nothing.
- **Cache invalidation**: [`src/utils/cache-invalidation.ts`](./src/utils/cache-invalidation.ts). Tags live next to the query that sets them; a content/likes split is [#289](https://github.com/fringe4life/3dmodels/issues/289) and is low likelihood. Reference data that is fixed at build — the `CATEGORIES` set — needs no tag at all: a rename rides a deploy, because `"use cache: remote"` entries are keyed by `buildId` ([ADR-0007](./docs/adr/0007-categories-stay-a-code-constant.md)).
- **Deploy**: Vercel. [`vercel.ts`](./vercel.ts) sets `bunVersion: "1.4.x"` and `installCommand: bun install`; the build script is `bun --bun next build`. Do not set `engines.node` alone — it overrides `bunVersion`. Git auto-deploys are off (`git.deploymentEnabled: false`). Env vars mirror `.env.schema`; secrets and CI notes in [docs/VARLOCK.md](./docs/VARLOCK.md).

## Docs

`README.md` is capped at 150 lines and `bun run readme:check` enforces it. Put a decision in [`docs/adr/`](./docs/adr), topic detail in [`docs/`](./docs), styling in [DESIGN.md](./DESIGN.md), and vocabulary in [GLOSSARY.md](./GLOSSARY.md). A doc keeps only what the code, the config, the generated schema and the vendor docs do not say — restating one of those is a defect, and a proposal or an unwired gap becomes an issue instead of a doc section. Where a fact belongs is [docs/agents/agent-memory.md](./docs/agents/agent-memory.md).
