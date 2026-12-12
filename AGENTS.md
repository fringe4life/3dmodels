<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

`next dev` restores this block if you remove it. Commit it with your changes to keep the working tree clean.

<!-- END:nextjs-agent-rules -->

## Docs map

| Concern                                         | Doc                                                          | Read it when                                                                       |
| ----------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Local setup, commands, pre-commit gates, deploy | `CONTRIBUTING.md`                                            | running the app, changing scripts or hooks                                         |
| Styling, tokens, browser floor, Panda MCP       | `DESIGN.md`                                                  | changing `theme/`, `src/app/**` or any CSS                                         |
| Canonicals, sitemap, robots                     | `docs/SEO.md`                                                | touching listing query state, `generateMetadata`, or the sitemap and robots routes |
| Listing URL shape, cursor paging                | `docs/adr/0001-cursor-pagination.md`                         | changing `query`, `sort`, `cursor`, `direction` or `limit`                         |
| Auth, OAuth, sessions                           | `src/lib/auth`, `src/app/api/[[...slugs]]`                   | touching Better Auth or session code; Better Auth's own docs are authoritative     |
| Action error handling, `tryCatch` scope         | `docs/adr/0004-action-errors-have-one-lane.md`               | changing how an action reports failure                                             |
| Brands, mints, guards, brand casts              | `docs/adr/0006-a-brand-arrives-by-parse-or-a-named-mint.md`  | adding a branded id or slug, or a `toXxx` / `isXxx`                                |
| Environment, secrets                            | `docs/VARLOCK.md`                                            | touching `.env.schema`, Varlock or CI env                                          |
| Cache tags, invalidation, `sort=popular`        | `src/utils/cache-invalidation.ts`, `src/features/models/dal` | changing a `cacheTag` / `cacheLife` or the invalidation path                       |
| `in` / `out` on a generic                       | `docs/TYPE-VARIANCE.md`                                      | annotating a generic, or reading `TS2636` / `TS2637`                               |
| Categories: slug set, labels, brand             | `docs/adr/0007-categories-stay-a-code-constant.md`           | adding a category, or moving where labels come from                                |
| Where an agent fact belongs                     | `docs/agents/agent-memory.md`                                | learning anything a later session is expected to know                              |
| Push, PR, merge, approvals, arguing a direction | `docs/agents/collaboration.md`                               | before pushing, merging, writing to GitHub, or implementing a stated direction     |

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues (`gh` CLI; run outside the Cursor sandbox). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role triage vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` + `docs/adr/`. See `docs/agents/domain.md`.

### Kody packages

Two skills are authored on Kody rather than here: `@fringe4life/3dmodels-feature-blueprint` teaches how a feature is built, and `@fringe4life/see-pr-through` owns the PR handoff. Load them with Kody `search()`. Edit the package and then mirror it into `.agents/skills/`, never the other way round — the repo copy only exists so hosts that scan that folder discover the pointer.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
