import { safeParse } from "valibot";

import { userIdSchema } from "@/db/brand-schemas/user-id";
import type { UserId } from "@/db/types";

/**
 * The session boundary: Better Auth types a session's user id as `string`, and
 * this is the one place it becomes a `UserId`.
 *
 * A parse, not a cast. The brand has no runtime presence, so a mint that only
 * returned its argument asserted a fact nobody had checked — the value then sat
 * in branded columns with nothing behind it. The schema checks what the vendor
 * lets us check, and a session that fails reads as unauthenticated instead of
 * reaching a branded column (ADR-0009).
 */
export function parseUserId(value: string): UserId | undefined {
  const result = safeParse(userIdSchema, value);

  return result.success ? result.output : undefined;
}
