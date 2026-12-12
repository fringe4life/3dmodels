---
status: accepted
---

# Actions throw; `handleServerError` is the only error lane

next-safe-action offers two ways for an action to report failure, and they do not meet. **Throwing** sends the error to `handleServerError` in `src/lib/safe-action.ts`, which is the only place that logs and the only place that decides what text is safe to show: a 4xx `APIError` with a message passes through, anything else is logged and replaced with `DEFAULT_SERVER_ERROR_MESSAGE`. **`returnServerError(msg)`** throws an internal error whose digest carries `msg` verbatim to `result.serverError`; it never reaches `handleServerError`, so it is an early return that bypasses the lane rather than a handler of its own.

An action therefore owns no error handling. It authenticates, calls a `dal/` function, invalidates, and lets whatever fails fail upward. `returnServerError` is reserved for a branch the code can actually reach where the message is the actionable answer and needs no log — today that is `sign-in-github.ts`, where a provider may return no redirect URL. `sign-out-action.ts` did neither: it caught the error, discarded it, and returned one hardcoded string, so a client-safe `APIError` message was lost and nothing was logged. Its `!data` arm could not fire at all, because Better Auth's `/sign-out` deletes the cookie and answers `{ success: true }` even with no session, swallowing its own session-delete failure.

**Reads keep `tryCatch`.** A `queries/` or `dal/` read has a degraded answer that is still correct — an empty list, a default flag — and `get-user.ts` turns a failed session lookup into `{ isAuthenticated: false }`. A write has no equivalent: a like that was not recorded is not "no likes". The two layers differ in whether a fallback exists, not in whether they are allowed to fail.

## Considered Options

- **`tryCatch` in actions with a logging helper.** Preserves a non-throwing body, but duplicates `handleServerError`'s two jobs (log, map) and gives every action a second place to get the client message wrong. The helper would have to re-derive the same `APIError` range check.
- **`returnServerError` everywhere, by translating expected failures into it.** Removes thrown errors as a concept, but the payload crosses on a digest and skips logging by design, so unexpected failures would arrive at the client unlogged and unclassified. It also cannot be reached from middleware or a helper the way a throw can.
- **Drop `tryCatch` from reads as well.** Consistent on paper, but turns a single missing row or a transient read failure into a page-level error instead of the empty state the listings already render.

## Consequences

- `sign-out-action.ts` calls `auth.api.signOut` and redirects; an unexpected failure now logs and returns the default message, and a 4xx `APIError` message reaches the user.
- The `if (!session) returnServerError(...)` guards in `sign-in.ts` and `sign-up.ts` are gone: Better Auth throws on bad credentials and returns a session on success, so the branch was unreachable.
- `biome.json` blocks `@/utils/try-catch` under `src/features/**/actions/**` and `src/lib/**/*-action.ts`, so the rule fails a check rather than surviving in prose. `tests/unit/lib/safe-action.spec.ts` pins the `returnServerError` bypass and the leak behaviour.
- `actionClient` has exactly two legitimate uses: a write that **establishes** a session (sign-in, sign-up, GitHub start) and a write that ends one **idempotently** (sign-out, whose `react-doctor/server-auth-actions` override in `doctor.config.ts` now records the reason).
- `get-user.ts` keeps its `tryCatch`. That a database outage reads as "signed out" is a deliberate read fallback, and a separate question from this decision.

**Revisit when:** next-safe-action exposes one hook that both logs and maps an unexpected failure, or an action needs to mutate and return domain data in the same response — either would split the single lane this decision depends on.
