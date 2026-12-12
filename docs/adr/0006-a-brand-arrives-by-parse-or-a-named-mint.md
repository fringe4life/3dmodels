---
status: superseded
superseded-by: 0009
---

# A brand arrives by parse; a cast is not a receipt

A brand has no runtime presence. The type exists only in the compiler, so a value that arrives through `value as Brand` is a claim about a check nobody can see, written in the one place a reviewer is least likely to look. Three such casts stood in `src/db/utils/` — `toCategorySlug`, `toModelSlug`, `toUserId` — and each one put an unchecked string into a column that everything downstream trusts. They are gone. Every brand now enters through a validator, and the two boundaries whose values arrive unvalidated — a session, a seed draft — parse at that boundary.

The database layer is in scope and deliberately not in question: a `.$type<UserId>()` column types the driver's output because the write path validated it before the insert. That annotation is compile-time only and is sound exactly when the write path is branded, so a table a vendor writes directly needs a read boundary that earns the brand back. That is why `parseUserId` exists and the auth columns stay annotated.

## The inventory

| Site                                                                     | Brand                       | Comes from                    | What proves it                                          | On failure                              |
| ------------------------------------------------------------------------ | --------------------------- | ----------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `db/utils/parse-model-id.ts` `parseModelId`                              | `ModelId`                   | a cursor, a route segment     | `modelIdSchema` — a regex over `UUID_V7_REGEX`          | `undefined`; the caller shows no cursor |
| `db/utils/model-slug.ts` `parseModelSlugOrThrow`                         | `ModelSlug`                 | seed drafts, `slugify` output | `modelSlugSchema` — a regex pinned to `slugify` by test | throws; the seed stops                  |
| `db/utils/category-slug.ts` `isCategorySlug`, `parseCategorySlugOrThrow` | `CategorySlug`              | a route segment; `CATEGORIES` | `categorySlugSchema` — `picklist` over the tuple        | `notFound()`; the seed stops            |
| `db/utils/user-id.ts` `parseUserId`                                      | `UserId`                    | `session.user.id`             | `userIdSchema` — an id is present                       | reads as unauthenticated                |
| `db/utils/model-id.ts` `createId`                                        | `ModelId`                   | `uuidv7()`                    | parsed by `parseModelId` before it leaves               | throws into `handleServerError`         |
| `db/schema/{models,likes,auth}.ts` `.$type<>()`                          | all four                    | the Drizzle driver            | the write path was branded                              | none — compile-time only                |
| `db/seed.ts`                                                             | `ModelSlug`, `CategorySlug` | data we wrote                 | parsed before the insert                                | throws                                  |

Three shapes of guard, chosen by the caller rather than by the brand: a predicate when the caller branches, a parse returning `undefined` when it has a fallback, and a parse that throws when failure is a bug in our own data. #352 collapses the shared `safeParse` behind them; it does not change which shape a seam wants.

## A schema that carries a brand must be able to fail

`modelSlugSchema` was `string()` with a brand attached: it accepted `""`, `"../etc"`, `"Cool-Model"` and every other string. A schema that cannot fail is a type annotation that skipped its review. It now carries `MODEL_SLUG_REGEX` — the charset `slugify` can emit under `MODEL_SLUGIFY_OPTIONS` — and that regex is the whole guard:

```ts
safeParse(modelSlugSchema, slug).success;
```

The `slugify` call that used to sit beside it was redundant. Input `-` becomes a space and back again, `strict` drops everything outside `[A-Za-z0-9\s]`, and `lower` lowercases, so the strings slugify leaves untouched are exactly `[a-z0-9]+(-[a-z0-9]+)*`. Measured over 90k exhaustive short strings and 200k random ones, the regex and idempotency agreed in both directions every time. `tests/unit/db/model-slug.spec.ts` pins that equality against `slugify` itself, so changing the options fails a test rather than drifting the guard.

## What `UserId` can and cannot prove

Better Auth generates user ids as 32 characters of `[A-Za-z0-9]`, but that is an internal default: `advanced.database.generateId` and any future patch can change it. A regex over it would turn an upgrade into a mass sign-out, at the one boundary with no fallback — so `userIdSchema` proves existence and says so.

That is a receipt, not a formality. It fails on the one value that is definitely wrong, and the boundary reports failure in its own lane: no session, no authenticated state. Nothing reaches a branded column on the strength of a cast.

## Rules

1. **A brand enters a value only through a validator.** No cast to a brand, anywhere. Guards live in `src/db/utils/`: `isXxx` (predicate), `parseXxx` (returns `undefined`), `parseXxxOrThrow` (failure is a bug). A `toXxx` that returns its argument is the thing this ADR removes.
2. **A schema that carries a brand must be able to fail.** `string()` plus `brand()` is only acceptable with the strongest predicate the source allows — today that is emptiness for `UserId` — and the doc comment names the vendor that withholds the shape.
3. **Parse where the source is checkable; a generator parses its own output.** `createId` parses `uuidv7()` rather than asserting it, and `parseUserId` parses the session rather than trusting it.
4. **A closed literal union is carried by the union, not by a brand.** `CategorySlug` remains a vocabulary name threaded through columns and parameters, but it arrives by `picklist` like everything else — the brand is not what keeps the ten literals out of a `string`.
5. **A package's output is parsed, not minted by assertion.** The doc comment names the package, and the guard proves the package's contract instead of restating it. `slugify` output is checked by regex rather than by re-running `slugify` per row.
6. **`server-only` follows the import graph, not the brand** — and ADR-0008 says which dependency makes the marker necessary. `createId` is server-only because it holds the generator; the guards beside it are universal.

## Considered Options

- **Keep assertive mints inside `src/db/utils/`.** The previous rule. It confines the cast to one directory but does not make it a check: the value crosses every other module branded, and the directory reads as permission to cast. A cast in a file called `user-id.ts` is indistinguishable from a cast in a route.
- **Verify every mint with a regex, including `parseUserId`.** Pins an internal Better Auth format, and a patch bump signs every user out at once.
- **Drop the `UserId` brand and let the columns hold `string`.** Then nothing separates an author id from any other id, and the session boundary stops being typed at all. The problem was the cast, not the name.
- **Omit the id and put it back** — `const { id, ...rest }` and recombine. The value is the same one, so a recombine needs the same receipt; omission changes the shape of the code, not the evidence.
- **Ban brand casts with a Biome rule.** `noRestrictedTypes` restricts a type's use, not a cast to it, so it would flag every legitimate `UserId` annotation. Not expressible as a lint rule in Biome 2; #327's allowlist test is.

## Consequences

- Adding a brand means a schema, a guard, and the boundary that calls it — not a cast.
- #327's allowlist becomes a zero-cast assertion: a source-reading test finds nothing to allow, so the first `as Brand` to appear fails.
- `.$type<>()` rows stay. They are compile-time and sound only under rule 1, which is why the vendor-written table is the one with a read boundary.
- The seed now regex-checks 52 slugs and ten category slugs per run, and throws on a bad draft instead of inserting it.
- `get-user.ts` no longer narrows with a truthiness test; the parse owns that lane, so a session with no usable id is unauthenticated rather than partially built.
- Adding a brand whose source has no published shape means deciding what _can_ be checked and recording the limit, not reaching for a cast.
