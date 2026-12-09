# Environment and secrets

`.env.schema` is the single declaration of environment config — names, types, validation and secret resolvers. Values never live in it. Server code reads `import { ENV } from "varlock/env"`; client code reads `process.env.NEXT_PUBLIC_*`. `@varlock/nextjs-integration` replaces `@next/env` through a package override and a plugin in `next.config.ts`.

## Rules

- **`experimental.typedEnv` stays off.** Next-authored env types would compete with the Varlock-generated ones in `src/env.d.ts`.
- **Varlock is the only env validator.** Do not add Valibot or any other schema over `.env.schema`.
- **Bun loads no `.env` files of its own.** `bunfig.toml` sets `env = false`, so Varlock's resolution order is the only one. `dev` and `build` go through the Next plugin; the `db:*` and seed scripts wrap `varlock run --`; tests use the `[test] preload` chain in `bunfig.toml`.
- **`.env.test` is committed** with static fixtures, so `bun run test` never reaches Bitwarden. Keep it fixture-only.
- **Bitwarden is optional.** `@varlock/bitwarden-plugin` resolves `bitwarden("uuid")` from Secrets Manager using `BITWARDEN_ACCESS_TOKEN`; local work can use literal strings instead.

## Generated types

`bun run env:typegen` runs `varlock codegen` and writes the tracked `src/env.d.ts`. Editing `.env.schema` without regenerating leaves `ENV` stale, so lint-staged runs it whenever `.env.schema` is staged and stages the new types alongside.

## Open

`varlock scan` for leaked secrets is not wired into CI.

## Docs

Varlock publishes agent surfaces, so nothing here restates them:

- Docs MCP: `https://docs.mcp.varlock.dev/mcp` (streamable HTTP), `https://docs.mcp.varlock.dev/sse`
- Skill: `https://varlock.dev/.well-known/agent-skills/varlock/SKILL.md`
- Index for agents: `https://varlock.dev/llms.txt`, `https://varlock.dev/llms-small.txt`
- Integrations: [Bun](https://varlock.dev/integrations/bun/), [Next.js](https://varlock.dev/integrations/nextjs/), [Bitwarden plugin](https://varlock.dev/plugins/bitwarden/)
