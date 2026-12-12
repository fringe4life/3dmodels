# A generated file that needs a hand-maintained invariant is produced through a wrapper

`src/db/schema/auth.ts` is written by `bun run auth:generate` — `auth@1.7.4 generate --output ./src/db/schema/auth.ts --yes` — and it must carry something the generator cannot emit: `$type<UserId>()` on `user.id`, `session.userId` and `account.userId`, so a user id is a branded `UserId` rather than a plain `string`. Those lines, and the `import type { UserId } from "../types"` they need, were hand-added in `5fa2249` — then as `User` and from `../brands`, renamed in [#323](https://github.com/fringe4life/3dmodels/issues/323) — while `CONTRIBUTING.md` said "never hand-edit the schema". The next regeneration would have removed them without a warning.

Nothing would have caught it. Dropping `$type<User>()` widens `user.id` to `string`, and no other column or function parameter is branded yet, so `bun run type` stays green: the erosion is invisible to the compiler until a branded slot exists to assign into. The generator offers no hook — `auth generate --help` lists `--cwd`, `--config`, `--output`, `--adapter`, `--dialect`, `--yes` only — and the prose that named the rule was already violated by the code.

So `auth:generate` runs the CLI through `scripts/auth/generate.mjs`, which patches the output and **fails when an anchor does not match exactly once**. The anchors are one `sqliteTable("…")` declaration per branded table (`user`, `session`, `account`), the single `id` or `userId` column each must contain, and an import block to place the brand's type import after. A change in the generator's output is a loud failure, not a silent drop. `tests/unit/db/auth-schema-brand.spec.ts` pins the patch: patching the generator's own output must reproduce the committed file byte for byte, and the committed file must still carry the brand, so a run that bypasses the wrapper fails `bun run test`.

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
- The wrapper names the brand in one constant (`BRAND`) and its target columns in `BRANDED_COLUMNS`, both in `scripts/auth/generate.mjs`. When `src/db/brands.ts` was dissolved and the brand became `UserId` (#323), the constant and its test moved with it and the anchor list grew from one column to three; the wrapper's shape did not change.
- `CONTRIBUTING.md` points at the wrapper instead of saying "never hand-edit", which was true of the intent and false of the code.
- The same shape is available for any future generated file that needs an invariant: wrap the command, anchor the patch, fail on drift, pin it with a test.
