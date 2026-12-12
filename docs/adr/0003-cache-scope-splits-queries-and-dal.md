---
status: accepted
---

# Cache scope splits `queries` from `dal`

Next.js recommends a server-only Data Access Layer that performs authorization and returns DTOs, while this repo also keeps raw Drizzle reads in `queries/` and lets pages call them. We split the two by **cache scope**, not by whether a read needs auth — and the scope is set by the directive on the function, not by the folder. Anything inside `"use cache"` / `"use cache: remote"` returns the same rows for every visitor, so it may not learn who is looking. A `dal/` module is where per-request state is read — `getUser()`, `headers()`, `cookies()` — and where cached output is composed with viewer state into a DTO. The listing is the two halves of one path: `searchModels` under `dal/` carries the remote cache, and the `queries/` helper it calls is uncached by itself. Auth is a symptom; identical-for-everyone is the cause.

That distinction is enforceable where a naming rule is not. Next throws when a plain `use cache` function reads `headers()` or `cookies()`; `getUser()` reads `headers()` and calls `connection()`, so knowing the viewer means leaving the cached scope; and a boundary rule keeps `queries/**` from importing `@/lib/auth` at all, which a renamed `userId` parameter cannot dodge.

## Considered Options

- **Dal as the only import surface** (`queries/` private to `dal/`). Matches the Next.js audit line literally — "database packages not imported outside the DAL" — but adds pass-through wrappers for `sitemap.ts`, `generateStaticParams` and `generateMetadata`, and roughly doubles the dal's interface without adding depth. The deletion test fails: delete the wrapper and the complexity does not reappear anywhere.
- **Collapse `queries/` into `dal/`.** Loses the shared-versus-per-viewer split that `getMostLiked` depends on: its ranking is cached for everyone, its heart state is read per request.
- **"Requires auth" as the axis.** A rule about parameter names. A rename to `viewer` defeats it and nothing enforces it.

## Consequences

- `likes/queries/like-status.ts` moved to `likes/dal/`. Its two reads were the only violations; every other `queries/` caller (pages, sitemap, `generateStaticParams`, metadata) is conformant because those rows are viewer-independent.
- `MOST_LIKED_LIMIT` moved to `constants.ts` — a queries module is not a home for a UI sizing value.
- A `queries/` module that needs to know who is looking is a bug, not a design choice.
- Authorization still sits at the write (`authActionClient`) and at the data source. This split is about cache correctness and personalisation, not access control.
- `getHasLikedStatus` and `toggleLikeForModel` take a `UserId`, minted once at the session boundary in `getUser` (ADR-0006), so a caller cannot pass a raw string. What is still missing is the inference that would retire the mint: Better Auth's `$Infer.Session` ignores the column brand (#323).

**Revisit when:** `queries/` gains a per-request cache that lets a read depend on the viewer without pinning the result across users, or the read path stops being statically cacheable at all.
