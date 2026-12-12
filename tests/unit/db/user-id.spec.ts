import "../../setup/test-globals";
import { describe, expect, it } from "bun:test";
import { parseUserId } from "../../../src/db/utils/user-id";

/**
 * Better Auth owns the id's format and does not publish it, so the receipt is
 * existence only (ADR-0009). These cases pin that choice: a plausible vendor id
 * of any shape must pass, and only a missing one may fail — a stricter schema
 * here would be an auth outage on an upgrade.
 */
describe("parseUserId", () => {
  it("accepts the shapes a vendor id may take", () => {
    expect(parseUserId("Kp4Qm2vTn8XrZ1wLcYbA6sJdE9fGh3iU")).toBe(
      "Kp4Qm2vTn8XrZ1wLcYbA6sJdE9fGh3iU",
    );
    expect(parseUserId("01900000-0000-7000-8000-000000000001")).toBe(
      "01900000-0000-7000-8000-000000000001",
    );
    expect(parseUserId("a")).toBe("a");
  });

  it("returns undefined for an absent id", () => {
    expect(parseUserId("")).toBeUndefined();
  });
});
