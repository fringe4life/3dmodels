---
status: accepted
---

# Local and CI lint and types run on Bun; Vercel stays on tsc

Local `bun run check` and GitHub Actions lint through Ultracite on `bun lint` and `bun fmt`. CI typecheck is `bun check --no-script` (tsgo). Vercel `next build` still runs the project's `tsc` via `experimental.useTypeScriptCli`. The Functions `bunVersion` is not that gate.

House import bans live in `oxlint.config.ts` overrides: `uuidv7` except `src/db/utils/model-id.ts`; relative imports under `src/db`; `@/utils/try-catch` in actions; `@/lib` in component specs. Biome and Grit are gone.

## Considered Options

- Wait for Vercel Bun 1.5: delays lint and CI types for a Functions runtime that does not run them.
- `ignoreBuildErrors` on Vercel: would drop the `tsc` gate the deploy still has.
- Bare `bun check` as the type script: `"check": "ultracite check"` would steal the command.

## Consequences

- CI pins Bun 1.5.0.
- The `typescript` package stays for Next and the editor.
- `bun check` without `--no-script` still runs lint, not the typechecker.

**Revisit when:** Vercel offers Bun 1.5 as a Functions runtime and one typechecker on both sides is worth the cutover.
