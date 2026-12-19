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
| Brands, guards, mints, categories               | `docs/adr/0009-a-brand-enters-by-a-guard.md`                 | adding a branded id or slug, a guard, a mint, or a category                        |
| Environment, secrets                            | `docs/VARLOCK.md`                                            | touching `.env.schema`, Varlock or CI env                                          |
| Cache tags, invalidation, `sort=popular`        | `src/utils/cache-invalidation.ts`, `src/features/models/dal` | changing a `cacheTag` / `cacheLife` or the invalidation path                       |
| `in` / `out` on a generic                       | `docs/TYPE-VARIANCE.md`                                      | annotating a generic, or reading `TS2636` / `TS2637`                               |
| Following or writing an ADR                     | `docs/agents/domain.md`                                      | reading a decision, or superseding one; `bun run adr:check`                        |

## Agent skills

### Migration session start

Before working on `migrate/vanilla-extract`, follow [sync-migrate-vanilla-extract](.agents/skills/sync-migrate-vanilla-extract/SKILL.md). This temporary skill lives in the repository, not on Kody. Never rebase or force-push the migration branch. Get permission before merging.

### Issue tracker

Issues live in this repo's GitHub Issues (`gh` CLI; run outside the Cursor sandbox). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role triage vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` + `docs/adr/`. Every ADR carries a `status`; a superseded one names `superseded-by` and is history, not a rule. See `docs/agents/domain.md`.

### Skill stubs

A host that scans `.agents/skills/` finds one `SKILL.md` per skill — `feature-blueprint`, `see-pr-through`, `brands` — and each is a pointer, not the procedure. The body lives on Kody (`@fringe4life/see-pr-through`, or `@fringe4life/3dmodels#skills/<name>/SKILL.md`): edit it there and mirror down. A mirrored `references/` folder and installed vendor skills are gitignored, so the body never lands in git.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
