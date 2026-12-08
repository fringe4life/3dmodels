<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Docs map

| Concern                                          | Doc                                                                                            | Read it when                                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Styling, tokens, browser floor, Panda MCP        | `DESIGN.md`                                                                                    | changing `theme/`, `src/app/**` or any CSS                                         |
| Canonicals, sitemap, robots                      | `docs/SEO.md`                                                                                  | touching listing query state, `generateMetadata`, or the sitemap and robots routes |
| Listing URL shape, cursor paging                 | `docs/adr/0001-cursor-pagination.md`                                                           | changing `query`, `sort`, `cursor`, `direction` or `limit`                         |
| Auth, OAuth, sessions                            | `docs/AUTH_SETUP.md`                                                                           | touching Better Auth or session code                                               |
| Environment, secrets                             | `docs/VARLOCK.md`                                                                              | touching `.env.schema`, Varlock or CI env                                          |
| Query cost, cache lifetimes, live `sort=popular` | `docs/PERFORMANCE_IMPROVEMENTS.md`, `docs/MODEL_CACHE_SPLIT.md`, `docs/MUTABLE_SORT_KEYSET.md` | measuring listings or changing cache behaviour                                     |

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues (`gh` CLI; run outside the Cursor sandbox). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role triage vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` + `docs/adr/`. See `docs/agents/domain.md`.
