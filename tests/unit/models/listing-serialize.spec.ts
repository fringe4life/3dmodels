import { describe, expect, it } from "bun:test";
import type { ModelId } from "../../../src/db/types";
import { parseModelId } from "../../../src/db/utils/parse-model-id";
import { DEFAULT_SORT } from "../../../src/features/models/constants";
import { listingPaginationHrefs } from "../../../src/features/models/utils/listing-pagination-hrefs";
import { listingHref } from "../../../src/features/models/utils/listing-serialize";
import {
  DEFAULT_DIRECTION,
  DEFAULT_LIMIT,
} from "../../../src/lib/pagination/constants";

const baseValues = {
  cursor: null,
  direction: DEFAULT_DIRECTION,
  limit: DEFAULT_LIMIT,
  query: "",
  sort: DEFAULT_SORT,
};

describe("listingHref", () => {
  it("omits default pager keys when resetting", () => {
    const href = listingHref(
      "/3d-models?cursor=01900000-0000-7000-8000-000000000001&direction=backward&query=dragon",
      {
        cursor: null,
        direction: DEFAULT_DIRECTION,
        query: "dragon",
      },
    );

    expect(href).toBe("/3d-models?query=dragon");
  });

  it("sets sort and clears pager defaults", () => {
    expect(
      listingHref(
        "/3d-models?query=dragon&cursor=01900000-0000-7000-8000-000000000001",
        {
          cursor: null,
          direction: DEFAULT_DIRECTION,
          sort: "popular",
        },
      ),
    ).toBe("/3d-models?query=dragon&sort=popular");
  });
});

/** Ids are `ModelId`s (ADR-0009: parsed, never cast), including in fixtures. */
const modelId = (value: string): ModelId => {
  const parsed = parseModelId(value);

  if (!parsed) {
    throw new Error(`fixture is not a UUID v7: ${value}`);
  }

  return parsed;
};

describe("listingPaginationHrefs", () => {
  const firstId = modelId("01900000-0000-7000-8000-000000000001");
  const lastId = modelId("01900000-0000-7000-8000-000000000002");

  it("builds next and previous hrefs from item ids", () => {
    const hrefs = listingPaginationHrefs({
      base: "/3d-models",
      hasNextPage: true,
      hasPreviousPage: true,
      items: [{ id: firstId }, { id: lastId }],
      values: baseValues,
    });

    expect(hrefs.nextHref).toBe(`/3d-models?cursor=${lastId}`);
    expect(hrefs.previousHref).toBe(
      `/3d-models?cursor=${firstId}&direction=backward`,
    );
    expect(hrefs.limitOptions.find((o) => o.value === 20)?.href).toBe(
      "/3d-models?limit=20",
    );
  });
});
