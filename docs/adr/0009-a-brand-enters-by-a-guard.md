---
status: accepted
---

# A brand enters by a guard; a category stays a constant

Supersedes ADR-0006, ADR-0007 and ADR-0008. They are the same decision in three parts and kept restating each other; what still constrains code is here. All three stay in the tree as the record of how the decision changed — read one only when reconsidering that decision, never as a rule, and work from this file instead.

Four brands exist: `ModelId`, `ModelSlug`, `CategorySlug`, `UserId`. Each arrives through one Valibot schema in `src/db/brand-schemas/` — one brand per module — with a type-only alias in `src/db/types.ts` and its guard in `src/db/utils/`. **No cast to a brand exists anywhere.** A brand has no runtime presence, so `value as ModelSlug` asserts a check nobody ran, in the place a reviewer is least likely to look, and the value then crosses every other module on the strength of it.

## The inventory

| Brand          | Comes from                              | Guard                                                       | On failure                              |
| -------------- | --------------------------------------- | ----------------------------------------------------------- | --------------------------------------- |
| `ModelId`      | a cursor, a route segment               | `parseModelId` — `regex(UUID_V7_REGEX)`                     | `undefined`; the caller shows no cursor |
| `ModelSlug`    | a route segment, seed drafts, `slugify` | `isModelSlug`, `parseModelSlugOrThrow` — `MODEL_SLUG_REGEX` | `false`; the page 404s, the seed throws |
| `CategorySlug` | a route segment, `CATEGORIES`           | `isCategorySlug`, `parseCategorySlugOrThrow` — `picklist`   | `notFound()`; the seed throws           |
| `UserId`       | `session.user.id`                       | `parseUserId` — non-empty                                   | reads as unauthenticated                |

`createId` is the one mint: it parses `uuidv7()` before the id leaves, and is `server-only` because it holds the generator.

## Rules

1. **A brand enters a value only through a validator.** The caller picks the guard's shape: `isXxx` when it branches, `parseXxx` returning `undefined` when it has a fallback, `parseXxxOrThrow` when failure is a bug in our own data. A `toXxx` that returns its argument is a comment wearing a type.
2. **A schema that carries a brand must be able to fail**, on the strongest predicate its source allows. `userIdSchema` proves only existence because Better Auth owns a shape it does not publish; a regex over today's 32 characters would turn an upgrade into a mass sign-out at the one boundary with no fallback.
3. **A generator parses its own output, and a package's output is checked against a pattern the package publishes.** `createId` parses `uuidv7()`. `MODEL_SLUG_REGEX` matches exactly what `slugify` leaves unchanged under `MODEL_SLUGIFY_OPTIONS`, pinned to the library by test, so an option change fails a test instead of drifting the guard.
4. **A validator may ship to the client; a generator may not.** `isCategorySlug` is called by a route gate and, through the listing link in `models-sort-controls.tsx`, by a client component — Valibot in that chunk is the trade, not a leak. `createId` is marked because the client cannot run it. When a guard needs a predicate its schema cannot import without dragging something the client cannot run, split the module; never copy the predicate. Valibot is small and runs anywhere, so a schema in a client graph is the library doing its job: shaving it buys a few kilobytes in exchange for a second predicate that only a test keeps in step with the real one (ADR-0008).
5. **A column brand is compile-time only.** `.$type<>()` on `models`, `likes` and the auth tables is sound exactly under rule 1, which is why a table a vendor writes directly needs a read boundary that earns the brand back (`parseUserId`).
6. **Categories stay a code constant; the table holds labels.** `CATEGORIES` in `src/db/constants.ts` is the slug set — routing, the listing filters, the `picklist`, the branded `CategorySlug` and both column `enum`s derive from it. The `categories` table holds `display_name`, `getAllCategories()` feeds the nav, `categories.display_name` is joined into model rows, and `db:seed` rebuilds the table as a projection. The brand names the vocabulary; the `picklist` over the tuple is what keeps a stray string out.

## Considered Options

- **Cast at the boundary, in a `toXxx` helper.** The previous rule: it confines the cast to one directory without making it a check, and a cast in `user-id.ts` is indistinguishable from a cast in a route.
- **Regex every vendor id, including `UserId`.** Pins an internal Better Auth format, and a patch bump signs every user out at once.
- **The categories table as authority.** Turns a build-time guarantee into a per-request check, to buy admin-created categories nobody asked for.
- **Ban validators from client chunks.** Produces a second predicate per brand, a pinning test each, and a guard that can disagree with the schema the mutation validates with.
- **Drop the `UserId` brand.** Then nothing separates an author id from any other id and the session boundary stops being typed at all. The problem was the cast, not the name.

## Consequences

- Adding a brand means a schema, an alias, a guard and the boundary that calls it — not a cast. #327's source-reading test is what fails when one appears.
- Adding a category is a code change: `CATEGORIES`, then `db:generate`, `db:migrate`, `db:seed`. A label rename rides a deploy, and there is no `revalidateTag("categories")` path to write.
- Reopen the category decision only if categories become admin- or user-created — then the `picklist`, `isCategorySlug`, both column `enum`s and the route gates become runtime reads together.
- The seed checks every model and category slug per run and throws on a bad draft instead of inserting it.
- A brand whose source publishes no shape means deciding what _can_ be checked and recording the limit in the schema's doc comment.

**Revisit when:** categories become admin- or user-created (the `picklist`, both column `enum`s and the route gates then become runtime reads together), or Better Auth publishes the session id shape and `parseUserId` can prove more than existence.
