import { brand, minLength, pipe, string } from "valibot";

/**
 * A receipt, as narrow as the vendor allows: an id is present. Better Auth owns
 * the shape and does not publish it, so a regex over today's 32-character
 * default would turn an upgrade into a sign-in outage (ADR-0009). Existence is
 * the strongest claim that survives that, and it is the one the boundary
 * consuming it needs — a session with no id is not a session.
 */
export const userIdSchema = pipe(
  string(),
  minLength(1, "A non-empty user id"),
  brand("UserId"),
);
