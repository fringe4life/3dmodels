## Docs map

| Concern                                                                         | Doc                                                          |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Local setup, runtime, dev server, deploy                                        | `CONTRIBUTING.md`                                            |
| Scripts, pre-commit gates                                                       | `package.json`, `lint-staged.config.ts`                      |
| CI checks, required-check wiring, Settings steps agents cannot click            | `.github/workflows/README.md`                                |
| Styling, tokens, browser floor, Sprinkles; any CSS, `src/styles/`, `src/app/**` | `DESIGN.md`                                                  |
| Canonicals, sitemap, robots, listing query state, `generateMetadata`            | `docs/SEO.md`                                                |
| Listing URL shape: `query`, `sort`, `cursor`, `direction`, `limit`              | `docs/adr/0001-cursor-pagination.md`                         |
| Auth, OAuth, sessions; Better Auth's own docs are authoritative                 | `src/lib/auth`, `src/app/api/[[...slugs]]`                   |
| How an action reports failure, `tryCatch` scope                                 | `docs/adr/0004-action-errors-have-one-lane.md`               |
| Branded ids and slugs, guards, mints, categories                                | `docs/adr/0009-a-brand-enters-by-a-guard.md`                 |
| Environment, secrets, `.env.schema`, Varlock, CI env                            | `docs/VARLOCK.md`                                            |
| `cacheTag`, `cacheLife`, invalidation, `sort=popular`                           | `src/utils/cache-invalidation.ts`, `src/features/models/dal` |
| `in` / `out` on a generic, `TS2636` / `TS2637`                                  | `docs/TYPE-VARIANCE.md`                                      |
| Reading, writing or superseding an ADR; `GLOSSARY.md`; `bun run adr:check`      | `docs/agents/domain.md`                                      |
| GitHub issues via `gh`, run outside the Cursor sandbox                          | `docs/agents/issue-tracker.md`                               |
| Triage labels                                                                   | `docs/agents/triage-labels.md`                               |
