import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { betterAuth } from "better-auth/minimal";
import { drizzle } from "drizzle-orm/libsql";

/**
 * CLI-only Better Auth config for `auth:generate`.
 * No secrets, OAuth creds, or runtime plugins — keep schema-affecting options
 * in sync with `auth.ts` (adapter provider, email/password, database joins,
 * and any plugin that defines tables/columns).
 *
 * @internal The Better Auth generator reads this export; nothing in the app
 * imports it. `scripts/auth/generate.mjs` is the only reference and is what
 * keeps the file reachable for `fallow dead-code` — drop it there and both the
 * file and this export come back as findings.
 */
export const auth = betterAuth({
  advanced: { database: { joins: true } },
  // Generation needs the dialect, not the app's server-only catalog relations.
  database: drizzleAdapter(drizzle.mock(), { provider: "sqlite" }),
  emailAndPassword: {
    enabled: true,
  },
  // Placeholder so `betterAuth()` constructs without loading ENV secrets.
  secret: "cli-generate-only",
});
