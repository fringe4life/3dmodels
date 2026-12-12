---
status: superseded
superseded-by: 0009
---

# A brand arrives by parse, or by a mint that names its guarantee

Three casts to a brand remain in `src/`, and they are two different things wearing the same shape. `toModelSlug(slug)` asserts a value `slugify` produced; `toUserId(id)` asserts a value nothing checked. Both read as one line, both satisfy `tsc`, and neither leaves a trace of which it is. Two others asserted nothing worth asserting — `toModelId` and `toSort` — and are gone. This is the record of which is which, what makes each one sound, and the rule a new entry has to follow.

The database layer is in scope and deliberately not in question: a `.$type<UserId>()` column trusts the value it is handed because the write path validated it before the insert. Branding a column is an assumption about entry, and entry is where verification belongs.

## The inventory

| Site                                            | Brand          | Asserted from                     | What makes it hold                                                                                 | Kind                                |
| ----------------------------------------------- | -------------- | --------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `db/utils/category-slug.ts` `toCategorySlug`    | `CategorySlug` | `Category["slug"]`                | The parameter type is the ten-literal union; no other value compiles                               | type-level bridge, no runtime claim |
| `db/utils/model-slug.ts` `toModelSlug`          | `ModelSlug`    | `slugify()` output, database rows | `slugify` under `MODEL_SLUGIFY_OPTIONS` is the definition of the value (#326)                      | package contract                    |
| `db/utils/model-id.ts` `createId`               | `ModelId`      | `uuidv7()`                        | RFC 9562 generator; `modelIdSchema` accepts nothing that is not a v7 uuid                          | parse                               |
| `db/utils/user-id.ts` `toUserId`                | `UserId`       | `session.user.id`                 | Nothing verifies it. Better Auth owns the shape                                                    | **assertion, deliberate**           |
| `db/schema/{models,likes,auth}.ts` `.$type<>()` | all four       | Drizzle driver output             | The write path validated the value                                                                 | trusted column                      |
| `db/seed.ts` `toModelSlug(rest.slug)`           | `ModelSlug`    | seed drafts                       | Each draft is `slugify(name, MODEL_SLUGIFY_OPTIONS)`; pinned by `tests/unit/db/model-slug.spec.ts` | package contract                    |

`src/features/models/sort.ts` was a sixth and does not survive this. `Sort` branded the three `SORT_VALUES`, and `toSort(value as Sort)` minted it from a `SortList` that nuqs had already narrowed with `parseAsStringLiteral`. The brand added no vocabulary — `SortList` is a closed union, so a plain `string` could never reach it — while costing three casts, a `biome-ignore` in `get-models-list.ts` for switch cases the branded type confused, and a runtime Valibot import in `models-sort-controls.tsx`, which is a client component. It is now `SortList` everywhere, `isSortList` lives in `features/models/utils/is-sort-list.ts`, and the sort brand no longer drags Valibot into that client component. Valibot still arrives there by a different path — `listingHref` → `searchParamsParsers` → `parseModelId` — which is a bundle-boundary fix of its own, not this brand's.

## What a brand schema has to be able to do

`modelSlugSchema` was `string()` with a brand attached: it accepted `""`, `"../etc"`, `"Cool-Model"` and every other string. A schema that cannot fail is a type annotation that skipped its review. It now carries `MODEL_SLUG_REGEX` — the charset `slugify` can emit under `MODEL_SLUGIFY_OPTIONS` — and that regex is the whole guard:

```ts
safeParse(modelSlugSchema, slug).success;
```

The `slugify` call that used to sit beside it was redundant. Input `-` becomes a space and back again (the replacement is turned into whitespace before `\s+` is collapsed), `strict` drops everything outside `[A-Za-z0-9\s]`, and `lower` lowercases, so the strings slugify leaves untouched are exactly `[a-z0-9]+(-[a-z0-9]+)*`. Measured over 90k exhaustive short strings and 200k random ones, the regex and idempotency agreed in both directions every time. A looser regex would admit a slug the generator cannot produce; a stricter one would 404 a model that exists. `tests/unit/db/model-slug.spec.ts` pins that equality against `slugify` itself, so changing the options fails a test rather than drifting the guard.

The other schemas fail on something real — `modelIdSchema` on `UUID_V7_REGEX`, `categorySlugSchema` on `picklist(CATEGORY_SLUGS)` — except `userIdSchema`, which fails on nothing and is the one hole below.

## Rules

1. **A brand enters a value in `src/db/utils/`, through a mint or a guard.** Mints are `toXxx` (assertive, doc comment names the source), guards are `isXxx` (predicate) or `parseXxx` (returns `undefined`). No route, DAL, action or component casts to a brand; it calls a guard.
2. **A schema that carries a brand must be able to fail.** `string()` plus `brand()` verifies nothing and is only acceptable where the value has no published shape — today that is `UserId` alone, and its doc comment says so.
3. **Prefer the parse where the source is checkable.** `createId` parses `uuidv7()` rather than casting it; a cursor, a route segment and a form field are parsed or guarded already, never cast.
4. **A closed literal union does not need a brand.** The union already excludes `string`, so the brand buys nothing and the cast it needs is ceremony. `CategorySlug` keeps its brand only because it is a vocabulary type threaded through columns and parameters; note that `toCategorySlug(alreadyBranded)` compiles, so that brand does not police a lost one.
5. **A package's output may be minted without re-verification, and the doc comment names the package.** `slugify` output is minted by `toModelSlug`; the guard proves the mint's predicate statically instead of running `slugify` on every call.
6. **`server-only` follows the import graph, not the brand.** `model-slug.ts` no longer imports `slugify` — one `safeParse` replaced it — so it carries no `server-only` marker and the guard is client-safe. `slugify` enters the graph only where slugs are generated.

## The one open hole: `UserId`

Better Auth generates user ids as 32 characters of `[A-Za-z0-9]` (`@better-auth/core`'s `generateId()`), but that is an internal default: `advanced.database.generateId` and any future patch can change it. A regex over it would turn a Better Auth upgrade into a sign-in outage.

The fix is not a stronger schema. It is the session boundary: if `getSession`'s inferred user carried `UserId`, only Better Auth could produce the type and `toUserId` would disappear. It cannot today — Better Auth's `$Infer.Session` ignores the column's `$type` brand (#323) — so `toUserId` stays, with the guarantee recorded here instead of implied by a cast.

## Considered Options

- **Cast at each call site instead of in a mint.** The same assertions, now scattered, with nowhere to state the guarantee and no single place to read the inventory.
- **Verify every mint with a regex, including `toUserId`.** Pins an internal Better Auth format; a patch bump fails authentication for every user at the one boundary with no fallback.
- **Ban brand casts with a Biome rule.** `noRestrictedTypes` restricts a type's use, not a cast to it, so it would flag every legitimate `UserId` annotation. Not expressible as a lint rule in Biome 2.
- **Leave the rules in prose beside each mint.** Repeated at every mint, and wrong the first time one moves. `CONTRIBUTING.md` already lost that argument once (ADR-0005).

## Consequences

- `createId` can throw. It cannot in practice — `UUID_V7_REGEX` is RFC 9562 and `uuidv7()` is the generator — and if it ever did, the throw lands in `handleServerError` like any other failed write.
- `toModelSlug` stays a cast: verifying it per call would run `slugify` over trusted database rows on every read. Its doc comment names the two sources, and `tests/unit/db/model-slug.spec.ts` pins the seed drafts.
- `isModelSlug` is one `safeParse`, and `model-slug.ts` is no longer `server-only`: the guard can run in a client component, and `slugify` reaches a bundle only through the seed data that generates slugs.
- The regex is tied to `MODEL_SLUGIFY_OPTIONS` by test rather than by a runtime call. An option that rewrites characters — a different `replacement`, a locale, dropping `strict` — fails `model-slug.spec.ts` instead of changing which URLs resolve.
- `Sort` is gone; a new brand over a closed union should cite rule 4 rather than repeat it.
- Adding a brand means adding a row to the inventory table; a PR that adds a cast outside `src/db/utils/` is reviewed against this ADR (`Applies: docs/adr/0006-a-brand-arrives-by-parse-or-a-named-mint.md`). The allowlist is to be pinned by a test that fails on a fourth cast (#327).
- `UserId` is the only brand with no verification. Closing it is session-typing work, not a change to `db/utils/user-id.ts`.
