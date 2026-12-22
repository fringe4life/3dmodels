# 3D Models Gallery

A catalog of 3D-printable models: browse, search, sort, filter and page through it, and like what you find once you sign in.

## Stack

![Next.js](https://img.shields.io/badge/Next.js-16.6.0--canary.28-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.3.1-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1.2-3178C6?logo=typescript)
![vanilla-extract](https://img.shields.io/badge/vanilla--extract-1.21.3-000000)
![Drizzle ORM](https://img.shields.io/badge/Drizzle-1.0.0--rc.6-FFE66D?logo=sqlite)
[![Better Auth](https://img.shields.io/badge/Better%20Auth-1.7.31-000000?logo=better-auth&logoColor=white)](https://better-auth.com/)
![next-safe-action](https://img.shields.io/badge/next--safe--action-8.7.4-000000)
![Biome](https://img.shields.io/badge/Biome-2.6.11-60A5FA?logo=biome)

## What it does

- Browse the catalog by category, with a ranked "most liked" row on the home page.
- Search listings; the results stream in under a prerendered shell.
- Sort by A-Z, recent or popular, and page with an exclusive cursor — no offsets, no `COUNT(*)`.
- Sign in with email/password or GitHub to like a model; counts update optimistically.
- Responsive layouts, view transitions between listing pages, and an offline banner.

## Quickstart

Requires [Bun](https://bun.sh/) 1.4.0 or newer for install and dev, Node 26 for `bun run build`, and a Turso database.

```bash
git clone <repository-url>
cd 3dmodels
bun install
cp .env.schema .env   # fill in the values
bun run db:push
bun run dev
```

Open <http://localhost:3000> and create an account. `bun run db:seed` fills the
catalog with dummy models, but it needs a user to own them, so run it after you
have signed up — and expect it to clear the existing catalog first. Runtime,
environment and dev-server notes: [CONTRIBUTING.md](./CONTRIBUTING.md).

## Folder structure

```text
src/app/         home, listing and detail routes, auth, API, metadata routes
src/features/    models, categories and auth: components, queries, DAL, actions
src/components/  shared UI: navbar, pagination, search, forms, skeletons
src/lib/         session kernel, next-safe-action clients, cursor pagination
src/db/          Drizzle schema, brands, migrations, seed data
src/hooks/       shared React hooks
src/types/       shared types
src/utils/       cache invalidation, abort helpers, error wrappers
src/styles/      vanilla-extract theme, globals, Sprinkles and shell helpers
public/          hero images, logos, model thumbnails
scripts/         auth schema wrapper, README/ADR/features checkers
docs/            topic docs and ADRs
```

## Docs

| Doc                                                                              | Covers                                           |
| -------------------------------------------------------------------------------- | ------------------------------------------------ |
| [CONTRIBUTING.md](./CONTRIBUTING.md)                                             | local setup, runtime, dev server, deploy         |
| [AGENTS.md](./AGENTS.md)                                                         | docs map for coding agents                       |
| [package.json](./package.json), [lint-staged.config.ts](./lint-staged.config.ts) | scripts, pre-commit gates                        |
| [DESIGN.md](./DESIGN.md)                                                         | styling stack, tokens, browser floor, Sprinkles  |
| [GLOSSARY.md](./GLOSSARY.md)                                                     | domain vocabulary                                |
| [docs/](./docs)                                                                  | topic docs; decisions in [docs/adr/](./docs/adr) |
