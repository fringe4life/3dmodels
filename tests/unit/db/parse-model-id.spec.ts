import "../../setup/test-globals";
import { describe, expect, it } from "bun:test";
import { parseModelId } from "../../../src/db/utils/model-id";

const SAMPLE_CURSOR = "01900000-0000-7000-8000-000000000001";

describe("parseModelId", () => {
  it("returns undefined for an empty cursor", () => {
    expect(parseModelId("")).toBeUndefined();
  });

  it("rejects a malformed or non-v7 uuid", () => {
    expect(parseModelId("not-a-uuid")).toBeUndefined();
    expect(
      parseModelId("01900000-0000-4000-8000-000000000001"),
    ).toBeUndefined();
  });

  it("brands a uuidv7 cursor", () => {
    expect(parseModelId(SAMPLE_CURSOR)).toBe(SAMPLE_CURSOR);
  });
});
