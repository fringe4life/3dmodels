import type { UserId } from "@/db/types";

/**
 * Better Auth types a session's user id as `string`. This is the one place it
 * becomes a `UserId`; every column and parameter downstream is branded, so a
 * dropped brand fails at the assignment in `lib/auth/get-user.ts` instead of
 * widening to `string` without a type error.
 */
export function toUserId(id: string): UserId {
  return id as UserId;
}
