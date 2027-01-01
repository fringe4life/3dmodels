---
name: feature-blueprint
description: Where a file goes under src/features, and whether a read belongs in queries or dal. Use when adding a feature, or adding, moving or reviewing any file under src/features.
---

# Feature blueprint

`src/features/<feature>/` holds one product domain. Below it sits a **slot** or a **sub-feature**, and that is checked rather than remembered: `bun run features:check` fails naming the path and the rule it broke. Run it before calling a move done, and treat its error messages as the list of record — which folders are slots lives there, not here.

## Slots, sub-features, features

A **feature** owns a route surface, a write, or a per-viewer read. A **slot** is a folder named for the kind of file it holds. A **sub-feature** is a nested domain that owns its own write or per-viewer read. A nested folder that owns neither is not one.

A capability that fits in a slot or two is files in those slots, carrying a prefix — `utils/listing-path.ts`, `components/model-back-link.tsx`. Three folders once existed for capabilities rather than domains, and each was flattened into the slots it used.

A feature may own no write and no per-viewer read at all: one is cached reads only, another hands its data to a vendor. Absence is a design, not a gap to fill.

| Move | Trigger |
| --- | --- |
| Up into `src/features/` | it owns a route surface, a write, or a per-viewer read |
| Out to `src/lib` (logic) or `src/components` | a **second** feature imports it, and it imports no feature's brand |
| Down to a sub-feature | the nested capability owns a write or a per-viewer read |
| Down to slots | it stops owning its own route, write and per-viewer read |

Shared code may not import a feature: `features:check` enforces it and the boundary preset backs it. A library is the same test in the other direction — no route, no write, no viewer read — so it takes the opaque type and the feature that owns the vocabulary narrows it (a cursor is a branded model id, ADR-0001).

## Place the read by cache scope

The line between `queries/` and `dal/` is **who is looking**, not whether auth is involved.

|  | `queries/` | `dal/` |
| --- | --- | --- |
| Rows | identical for every visitor | depend on the viewer |
| Cache | `"use cache"` or `"use cache: remote"` | per request, uncached |
| May read `headers()`, `cookies()`, the session | never | yes |
| Returns | joined row shape | DTO composed with viewer state |

The session read calls `headers()` and `connection()`, and Next throws when a plain `use cache` function reads `headers()` or `cookies()`. So a cached read cannot learn who is looking; the moment one needs to, it is a per-request read. A read that accepted a user id inside a cached module is the worked example — it now sits in the per-request one. `features:check` refuses the three imports that would let a cached module ask. Rationale: `docs/adr/0003-cache-scope-splits-queries-and-dal.md`.

A per-request read that reads search params opens with `await connection()`. A cached read aborts with its cache scope: `withAbort(promise, toCombinedAbortSignal(cacheSignal(), AbortSignal.timeout(ABORT_TIMEOUT_MS)))`.

## Each write in its own action file

One server action per file, kebab-case, named for the verb — the folder already says `actions`. Built on the authenticated action client with a Valibot input schema; `formDataInput` maps a form onto an object schema, `formActionInput` covers a bare submit. The action authenticates, calls a per-request read, then invalidates the tags it changed. Authorization lives here and at the data source, which is why the page rendering the button needs none.

A feature action delegates database access to its `dal/`. The Fallow feature-blueprint rule pack rejects runtime imports from the root `@/db` client in feature actions.

A feature holds as many actions as it has writes. One action per file, never a bag of handlers.

The unauthenticated client covers a write that **establishes** a session and one that ends it **idempotently** — sign-out, where the authenticated client answers "Authentication required" to a stale tab although the vendor endpoint deletes the cookie and succeeds without a session. Every other write needing a user is the authenticated client; the guard is the session read, called inside it.

### One error lane

An action owns no error handling. It throws, and `handleServerError` is the only place that logs and the only place deciding what text is safe to show: a 4xx `APIError` message passes through, anything else is logged and replaced with the default message.

`tryCatch` in an action fails two gates. It ships one hardcoded string for every cause, skips the log, and discards a client-safe message that was already correct. Reads keep it: they return a degraded value — an empty list, a default flag, an unauthenticated shape. A read with no sensible default throws instead.

`returnServerError(msg)` is not a handler: it throws an internal error whose digest carries `msg` verbatim to `result.serverError` and never reaches `handleServerError`, so nothing is logged. It belongs only on a branch the code can reach whose message is the whole answer — a provider that returns no URL.

The session kernel is not a feature. The vendor instance, the session read and the sign-out action sit together, and the auth chrome sits in shared UI, because shared code may not import a feature. That action keeps a suffix the actions slot drops: `actions/` says what the file is, the kernel folder does not. A suffix is signal only where the folder stays silent. Do not split the navbar's auth controls — sign-in is shared too, so moving only sign-out would break one group.

Rationale: `docs/adr/0004-action-errors-have-one-lane.md`.

### Schemas

A schema starts in the file that uses it. A **field** shared by two actions moves to the feature root, and each action keeps its own object schema composed from those fields. Two actions never share a whole form schema; when they would, they are one action. Duplication spends a drift budget, and the field is the unit that carries it.

Validate the shape, not a proxy for it. An email validator that requires a dot-separated TLD has a shortest address it accepts; a minimum length below that admits garbage and proves nothing. Shape is not length either: the validator's regex is unbounded and SQLite does not enforce a declared column length, so a maximum beside it is the only guard there is rather than a duplicate.

## Shape the DTO

Join the label; never map it. The joined row carries the display name, so no surface turns a slug into a label by hand. Drop what the surface cannot use.

## Server and client

Placement is decided by **who may import the module**, not by which folder is convenient. `import "server-only"` is the mechanism: it turns an accidental client import into a build error, so it goes on the module holding something the client cannot run — a generator, the vendor instance, the session read. Without it the import lands in a client chunk and nothing says so until someone reads the bundle report.

A component that needs state, events or a hook carries the client directive, and it is the client counterpart of a server file rather than a hook bolted onto one. Both sit in the same slot, each named for its side.

A validator is not a leak: a schema and its guard are pure and small, so a client chunk carrying one is a library working. The failure is a generator behind a parser. `references/placement.md` in the `brands` skill carries the full tiers and the split — that reasoning applies to any module here, not only to brands.

## Root files

`types.ts` and `constants.ts` at the feature root; `schemas.ts` joins them once a field is shared between actions. A vocabulary that pairs a value with its parser — a sort key, a filter — gets its own module beside them.

Branded values are a separate decision with a separate skill. Two facts cross into this page: a feature may **name** a brand and may not **make** one, because a mint lives where its generator may run; and a brand's schema, alias and guard are placed by who may import them, not by which feature uses them. Load `brands` for the rest — this page does not restate it.

## Done when

`bun run features:check` exits 0, and `bun run check` and `bun run type` pass.
