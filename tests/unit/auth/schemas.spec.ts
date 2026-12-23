import "../../setup/test-globals";
import { describe, expect, it } from "bun:test";

import { safeParse } from "valibot";

import { MIN_PASSWORD_LENGTH } from "../../../src/features/auth/constants";
import {
  emailSchema,
  passwordSchema,
} from "../../../src/features/auth/schemas";

describe("emailSchema", () => {
  it("accepts the shortest address the shape allows", () => {
    expect(safeParse(emailSchema, "a@b.co").success).toBe(true);
  });

  it("rejects addresses too short to be an address", () => {
    expect(safeParse(emailSchema, "k@y").success).toBe(false);
    expect(safeParse(emailSchema, "a@b.c").success).toBe(false);
  });

  it("rejects an empty address as invalid, without a length rule", () => {
    const result = safeParse(emailSchema, "");
    expect(result.success).toBe(false);
    expect(result.issues?.[0]?.message).toBe("Enter a valid email address");
  });

  it("rejects an over-long address", () => {
    const long = `${"a".repeat(250)}@b.co`;
    const result = safeParse(emailSchema, long);
    expect(result.success).toBe(false);
    expect(result.issues?.[0]?.message).toBe("Email is too long");
  });
});

describe("passwordSchema", () => {
  it("holds the eight-character floor", () => {
    expect(safeParse(passwordSchema, "Passw0rd").success).toBe(true);
    expect(safeParse(passwordSchema, "Passw0r").success).toBe(false);
  });

  it("reports the floor, not presence, for an empty password", () => {
    const result = safeParse(passwordSchema, "");
    expect(result.success).toBe(false);
    expect(result.issues?.[0]?.message).toBe(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
    );
  });
});
