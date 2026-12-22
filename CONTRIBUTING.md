# Contributing

## Runtime

Local `dev` and `start` run Next on Bun (`bun --bun next <cmd>`); `build`, `next:analyze` and Vercel run on Node 26 while `bun.lock` keeps `bun install`. Bun renames its process title, so a serving process still shows `comm=node` — `readlink /proc/<pid>/exe` settles which runtime it is.

## Setup

`bun install` sets up Husky. Turbopack extracts styles directly from `*.css.ts`.

Environment: [`.env.schema`](./.env.schema) declares every name and its resolver, and `.env` is a copy of it. A one-off CLI call takes the same wrapper the `db:*` scripts use: `varlock run -- bun x <cmd>`.

## Dev server

`bun run dev` is Turbopack on Bun. Renaming or deleting an export can leave an overlay — `Export X doesn't exist in target module` — naming an importer that no longer imports it, and it can outlive the edit by a compile or two. Confirm the file no longer mentions the symbol, run `bun run check` and `bun run type`, then reload.
