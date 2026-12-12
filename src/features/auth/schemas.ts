import { email, examples, maxLength, minLength, pipe, string } from "valibot";
import {
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PASSWORD_LENGTH,
  MIN_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "./constants";

/**
 * Field contracts shared by the auth actions. Each action composes its own
 * `object({ … })` from these; a whole form shape is never shared between two.
 *
 * `email()` checks the shape — Valibot's regex demands a dot-separated TLD of
 * two letters or more, so `a@b.co` passes and `k@y` does not — and rejects an
 * empty address on its own. `maxLength` is the only length bound: the regex
 * has none, and `users.email` is unbounded `text`.
 */
export const emailSchema = pipe(
  string("Email must be a string"),
  email("Enter a valid email address"),
  maxLength(MAX_EMAIL_LENGTH, "Email is too long"),
  examples(["john@gmail.com", "jane@protonmail.com", "mike@yahoo.com"]),
);

export const passwordSchema = pipe(
  string("Password must be a string"),
  minLength(1, "Password is required"),
  minLength(
    MIN_PASSWORD_LENGTH,
    `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
  ),
  maxLength(
    MAX_PASSWORD_LENGTH,
    `Password must be at most ${MAX_PASSWORD_LENGTH} characters`,
  ),
);

/**
 * Sign-in accepts whatever Better Auth will authenticate, so it carries no
 * format check: `email()` is a registration rule, and an address that predates
 * it — an apostrophe in the local part, say — still has a password to check.
 * Only the shape and the column's length bound apply; Better Auth judges the
 * rest. Screening it here rejects an existing account before its password is
 * ever looked at.
 */
export const signInEmailSchema = pipe(
  string("Email must be a string"),
  minLength(1, "Email is required"),
  maxLength(MAX_EMAIL_LENGTH, "Email is too long"),
);

/** Sign-in must not apply the registration password floor; Better Auth decides. */
export const signInPasswordSchema = pipe(
  string("Password must be a string"),
  minLength(1, "Password is required"),
  maxLength(MAX_PASSWORD_LENGTH, "Password is too long"),
);

export const nameSchema = pipe(
  string("Name must be a string"),
  minLength(MIN_NAME_LENGTH, "Name is required"),
  maxLength(MAX_NAME_LENGTH, "Name is too long"),
);
