import "../../setup/test-globals";
import { describe, expect, it } from "bun:test";
import { safeParse } from "valibot";
import {
  emailSchema,
  passwordSchema,
  signInEmailSchema,
  signInPasswordSchema,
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
});

describe("sign-in schemas", () => {
  it("does not apply the registration format rule to an existing address", () => {
    // Registration rejects a TLD-less address; sign-in must let Better Auth
    // answer, or an account created under looser rules cannot sign in.
    expect(safeParse(emailSchema, "k@y").success).toBe(false);
    expect(safeParse(signInEmailSchema, "k@y").success).toBe(true);
  });

  it("does not apply the registration password floor", () => {
    expect(safeParse(passwordSchema, "Passw0r").success).toBe(false);
    expect(safeParse(signInPasswordSchema, "Passw0r").success).toBe(true);
  });

  it("still requires both fields", () => {
    expect(safeParse(signInEmailSchema, "").success).toBe(false);
    expect(safeParse(signInPasswordSchema, "").success).toBe(false);
  });
});
