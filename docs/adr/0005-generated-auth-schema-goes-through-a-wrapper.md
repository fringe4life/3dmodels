---
status: accepted
---

# A generated file that needs a hand-maintained invariant is produced through a wrapper

`src/db/schema/auth.ts` is written by `bun run auth:generate` — `auth@1.7.4 generate --output ./src/db/schema/auth.ts --yes` — and it must carry something the generator cannot emit: `$type<UserId>()` on `user.id`, `session.userId` and `account.userId`, so a user id is a branded `UserId` rather than a plain `string`. Those lines, and the `import type { UserId } from "../types"` they need, were hand-added in `5fa2249` — then as `User` and from `../brands`, renamed in [#323](https://github.com/fringe4life/3dmodels/issues/323) — while `CONTRIBUTING.md` said "never hand-edit the schema". The next regeneration would have removed them without a warning.

Nothing would have caught it. Dropping `$type<User>()` widens `user.id` to `string`, and no other column or function parameter is branded yet, so `bun run type` stays green: the erosion is invisible to the compiler until a branded slot exists to assign into. The generator offers no hook — `auth generate --help` lists `--cwd`, `--config`, `--output`, `--adapter`, `--dialect`, `--yes` only — and the prose that named the rule was already violated by the code.

So `auth:generate` runs the CLI through `scripts/auth/generate.mjs`, which patches the output and **fails when a branded column is not found exactly once inside its table**. Which columns to brand is read out of the committed schema rather than listed beside the generator, so the wrapper follows the file that owns the invariant and never depends on how the generator quotes or wraps its output. The run generates into a gitignored scratch file under `.tmp/`, formats it with the repo's Biome config, re-applies the brands, and only then renames it over the committed file, so a failed run leaves the committed schema untouched ([#332](https://github.com/fringe4life/3dmodels/issues/332)). A change in the generator's output is a loud failure, not a silent drop. `tests/unit/db/auth-schema-brand.spec.ts` pins the pipeline: formatting the patched output of the generator must reproduce the committed file byte for byte, and the committed file must still carry the brand, so a run that bypasses the wrapper fails `bun run test`.

## Scope

This governs **Better Auth's generated schema only**. Generated files are not one policy:

- `drizzle-kit` migrations under `src/db/migrations/` are generated and committed, never edited, and carry no app-level invariant — nothing to re-apply.
- `styled-system/` from Panda is gitignored build output, regenerated on `prepare` and never reviewed.
- `.next/types` is compiler output.

The rule applies when a generated file must hold something the generator cannot produce. Then the invariant lives in the generation command, because that is the only path that always runs.

## Considered Options

- **Let the type error catch it.** Needs a branded slot to exist first, and would only fail at assignment sites — luck rather than coverage. It also reports the symptom far from the cause. Worth having as a second net once `UserId` propagates to the FK columns and DAL parameters (#323), which is why the patch is still worth keeping aligned with that rename.
- **A skill, or a markdown note beside the schema.** Nothing triggers on a generation run: `.cursor/hooks.json` fires on edits, and a skill loads only if an agent chooses it, so neither helps a human or CI. `CONTRIBUTING.md` already proved that prose loses this argument.
- **Stop generating and hand-maintain the 90 lines.** Removes the problem, but drops schema sync with Better Auth's plugins and `additionalFields` the moment the auth config changes.
- **Brand nothing on the column and mint `UserId` at the DAL boundary.** No special step at all, at the cost of a mint per read and the loss of the column guarantee.

## Consequences

- Regeneration is only correct through `bun run auth:generate`; calling the CLI directly is a bypass the unit test catches.
- The wrapper names the brand in one constant (`BRAND`) and reads the branded columns out of the committed schema (`brandedColumns`), both in `scripts/auth/generate.mjs`. When `src/db/brands.ts` was dissolved and the brand became `UserId` (#323), the constant and its spec moved with it and the set grew from one column to three; the wrapper's shape did not change.
- The CLI is the `auth` devDependency, not a version literal in the script. A literal was invisible to Dependabot and had drifted 26 minors behind the `better-auth` runtime it generates against, so the `.github/dependabot.yml` `bun-dependencies` group carries both and they move together.
- The wrapper drops the `authRelations` part the generator also emits. Relations are one hand-written `defineRelations` call in `src/db/schema/relations.ts`, where the app tables (`models`, `likes`, `categories`) join the same graph; the generated part repeats the auth entries beside them. Adopting it means composing relation parts in that file, which is a change to how the DB client is built, not to this wrapper.
- `CONTRIBUTING.md` points at the wrapper instead of saying "never hand-edit", which was true of the intent and false of the code.
- The same shape is available for any future generated file that needs an invariant: wrap the command, anchor the patch, fail on drift, pin it with a test.

**Revisit when:** Better Auth's generator emits the brand or the timestamp defaults itself, or the CLI grows a schema hook — either makes the patch step a wrapper over nothing.
