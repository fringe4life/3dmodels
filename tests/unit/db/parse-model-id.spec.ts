import "../../setup/test-globals";
import { describe, expect, it } from "bun:test";
import { parseModelId } from "../../../src/db/utils/parse-model-id";

const SAMPLE_CURSOR = "01900000-0000-7000-8000-000000000001";

describe("parseModelId", () => {
  it("returns undefined for an empty cursor", () => {
    expect(parseModelId("")).toBeUndefined();
  });

  it("rejects a malformed, non-v7 or wrong-variant uuid", () => {
    expect(parseModelId("not-a-uuid")).toBeUndefined();
    expect(
      parseModelId("01900000-0000-4000-8000-000000000001"),
    ).toBeUndefined();
    expect(
      parseModelId("01900000-0000-7000-c000-000000000001"),
    ).toBeUndefined();
    expect(parseModelId("01900000-0000-7000-8000-00000000000")).toBeUndefined();
  });

  it("brands a uuidv7 cursor", () => {
    expect(parseModelId(SAMPLE_CURSOR)).toBe(SAMPLE_CURSOR);
  });

  /**
   * The schema's regex carries the `i` flag, so an uppercase cursor parses
   * instead of 404ing. Pinned here because that is a flag on the predicate a
   * caller cannot see — the guard itself is now the schema.
   */
  it("accepts the uppercase form the schema's flag admits", () => {
    expect(parseModelId(SAMPLE_CURSOR.toUpperCase())).toBe(
      SAMPLE_CURSOR.toUpperCase(),
    );
  });
});
