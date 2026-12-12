---
status: superseded
superseded-by: 0009
---

# A validator may ship to the client; a generator may not

`parseModelId` read `UUID_V7_REGEX` instead of `modelIdSchema` to keep Valibot and `uuidv7` out of the chunk behind the listing sort controls (#333), and the category guard was about to follow (#351) — and a rule grew out of them: a client chunk should carry no validator. That rule is wrong. Valibot was chosen partly because it is small and runs anywhere; a schema in a client graph is the library doing its job, and forking a schema's predicate to shave it trades one source of truth for a few kilobytes and a second copy that has to be kept in step by a test.

The boundary worth policing is the dependency a client **cannot use**: a generator, a database client, a package that only runs on the server. Bytes a client can spend are a budget question; a dependency it cannot execute is a defect. This is the record of which side a brand's schema, guard and mint belong on, and of what a bundle report is evidence _for_.

## What the two halves cost

| Dependency                                       | In a client chunk | Why                                                         |
| ------------------------------------------------ | ----------------- | ----------------------------------------------------------- |
| a validator schema — `picklist`, `regex`, `pipe` | allowed           | pure, small, and the reason the library was chosen          |
| a guard wrapping one                             | allowed           | it is the schema                                            |
| a generator — `uuidv7()`, a hasher, a signer     | never             | it runs once on the write path, and the client never writes |
| a database client, an ORM                        | never             | the same, with credentials attached                         |
| a package the client cannot execute              | never             | it disables the page it reaches                             |

A schema and a generator are the same size of decision today and different sizes of consequence: the first costs bytes, the second costs a bundle that fails or a secret that ships.

## Rules

1. **Scope to a side by what that side cannot use, not by what it does not call.** A guard both sides call is universal and unmarked. A guard only a server read calls is marked server-only, so a stray client import fails the build (ADR-0006 rule 6). A check only the client needs — a form's optimistic pass, a locally parsed draft — stays client-only. The question is never "does the client call it" but "can the client run what it drags".
2. **Do not fork a schema's predicate to shave the validator.** A second predicate means a pinning test, two places to change a format, and a guard that can disagree with the schema it claims to mirror. When the schema's module carries something heavier, split that module (rule 3) rather than copy the predicate.
3. **A guard imports its schema. It holds its own predicate only when that import would drag something the client cannot run** — and then the fix is to split the modules, not to copy the predicate. `parseModelId` was a regex guard while its schema shared a module with `uuidv7()`; #350 put one brand per module and the mint in its own, so it is `safeParse(modelIdSchema, value)` again, and the cast it needed after its own regex test is gone.
4. **Measure, then decide — a number is not a verdict.** The type check cannot see a package in a chunk and the bundle report can, so run it. What the report is evidence for is a dependency the client cannot run. A chunk that grew by a validator and says so is answered by a decision, not by an automatic failure.
5. **A package-branded value keeps its package where the package already is.** When a brand's mint is a package's output, the package rides with the mint. The guard should read a pattern the package publishes, and import the package's own validator only when it publishes nothing else — and then the doc comment says the package is in that graph on purpose, so the next reader does not re-derive a regex against a shape only the vendor can settle.

## This repo, today

- `isCategorySlug` calls `categorySlugSchema`, and the listing route validator therefore reaches Valibot in a client chunk. Accepted: `picklist` over ten literals is the predicate, both a route gate and a client link call it, and nothing behind it runs on a server.
- `parseModelId` is `safeParse(modelIdSchema, value)`: the cursor parser carries Valibot and no cast, and this is the state #333 would have reached had the module split existed first.
- `createId` is `server-only` because it is the generator, and that is the boundary the marker is for. The client never generates an id.
- #351 lands the structural split — vocabulary data in `db/constants.ts`, the type in `db/types.ts`, the schema with the other brand schemas — and drops the bundle clause from its acceptance. Structure and bundle were two arguments; only the first survives.

## Considered Options

- **Ban validators from client chunks** — what the two refactors' acceptance criteria asked for. It produces duplicated predicates, a pinning test per brand, and guards that silently disagree with the schemas they mirror, to save a library that was chosen for exactly this.
- **Ban nothing** — leaves the real failure unpoliced: a generator reached from a client control costs the whole write path, and a bundle report nobody reads never says so.
- **Move every guard to a data predicate.** Sound where the schema's module is heavy, wrong as a rule: it makes the schema optional in practice, and the version that matters — the one a mutation validates with — drifts first.
- **Delete Valibot for a hand-rolled guard everywhere.** Replaces a maintained library with per-brand regexes, and moves the cost from the bundle to review.

## Consequences

- A bundle-shaped acceptance criterion reads "no generator, no database client, no server package in that chunk", not "no validator".
- A guard importing its own brand schema is the default; a guard holding its own predicate needs a comment naming the dependency it avoided and why that dependency cannot ship.
- ADR-0006 keeps its rules; this one supplies what its rule 6 implied — _which_ dependency makes `server-only` necessary. The rewrite of ADR-0006 should point here rather than restate it.
- `parseModelId`'s pinning test goes: the guard _is_ the schema, so there is nothing to pin. The cast it made after its regex test goes with it — and with the two other mints rebuilt as parsers (ADR-0006), no cast to a brand remains anywhere, so #327's allowlist becomes a zero-cast assertion.
