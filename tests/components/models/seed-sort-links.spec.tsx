import { afterEach, expect, it } from "bun:test";

import { cleanup, render } from "@testing-library/react";

import { SeedSortLinks } from "@/components/scripts/seed-sort-links";
// oxlint-disable-next-line no-restricted-imports -- This contract checks the real reset keys without mocking the module.
import { resetPager } from "@/lib/listing-url";

const DELETED_KEY = /base\.delete\("(?<key>[^"]+)"\)/gu;

afterEach(cleanup);

it("clears every pager key and sort in the seeded links", () => {
  const { container } = render(<SeedSortLinks />);
  const script = container.querySelector("script")?.innerHTML ?? "";
  const deletedKeys = new Set(
    Array.from(script.matchAll(DELETED_KEY), ({ groups }) => groups?.key)
  );

  expect(deletedKeys).toEqual(new Set([...Object.keys(resetPager), "sort"]));
});
