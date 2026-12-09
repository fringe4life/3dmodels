<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Docs map

| Concern                                         | Doc                                                          | Read it when                                                                       |
| ----------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Local setup, commands, pre-commit gates, deploy | `CONTRIBUTING.md`                                            | running the app, changing scripts or hooks                                         |
| Styling, tokens, browser floor, Panda MCP       | `DESIGN.md`                                                  | changing `theme/`, `src/app/**` or any CSS                                         |
| Canonicals, sitemap, robots                     | `docs/SEO.md`                                                | touching listing query state, `generateMetadata`, or the sitemap and robots routes |
| Listing URL shape, cursor paging                | `docs/adr/0001-cursor-pagination.md`                         | changing `query`, `sort`, `cursor`, `direction` or `limit`                         |
| Auth, OAuth, sessions                           | `src/lib/auth`, `src/app/api/[[...slugs]]`                   | touching Better Auth or session code; Better Auth's own docs are authoritative     |
| Environment, secrets                            | `docs/VARLOCK.md`                                            | touching `.env.schema`, Varlock or CI env                                          |
| Cache tags, invalidation, `sort=popular`        | `src/utils/cache-invalidation.ts`, `src/features/models/dal` | changing a `cacheTag` / `cacheLife` or the invalidation path                       |

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues (`gh` CLI; run outside the Cursor sandbox). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role triage vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` + `docs/adr/`. See `docs/agents/domain.md`.
