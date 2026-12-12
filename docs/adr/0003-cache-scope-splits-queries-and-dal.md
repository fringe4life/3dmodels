# Cache scope splits `queries` from `dal`

Next.js recommends a server-only Data Access Layer that performs authorization and returns DTOs, while this repo also keeps raw Drizzle reads in `queries/` and lets pages call them. We split the two by **cache scope**, not by whether a read needs auth: a `queries/` read runs inside `"use cache"` / `"use cache: remote"` and returns the same rows for every visitor, so it may not learn who is looking; a `dal/` read is per-request, is the only place that calls `getUser()`, and composes cached query output with viewer state into a DTO. Auth is a symptom; identical-for-everyone is the cause.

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
- `getHasLikedStatus` still takes a caller-supplied user id from `heart-button-server.tsx`; the type-level backstop (a brand mintable only in the auth module) is not in place yet.
