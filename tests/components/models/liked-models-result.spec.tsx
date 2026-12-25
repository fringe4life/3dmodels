import "../../../tests/setup/test-globals";
import { afterEach, describe, expect, it, spyOn } from "bun:test";

import { cleanup, render, screen } from "@testing-library/react";

import { LikedModelsResult } from "../../../src/features/models/likes/components/liked-models-result";
import type { LikedSearchValues } from "../../../src/features/models/likes/search-params";

/** A real `UserId`, so the base path is one the listing guard accepts. */
const BASE = "/users/01900000-0000-7000-8000-000000000001/likes" as const;

/** Listing defaults as literals: a component spec may not reach into `src/lib` (#343). */
const values: LikedSearchValues = {
  category: null,
  cursor: null,
  direction: "forward",
  limit: 10,
  query: "",
  sort: "alphabetic",
};

const model = {
  categoryDisplayName: "Tools",
  categorySlug: "tools" as const,
  dateAdded: new Date("2023-03-15T14:30:00Z"),
  description: "A pegboard holder for workshop tools.",
  hasLiked: true,
  id: "01900000-0000-7000-8000-000000000001",
  image: "/img/models/1.avif",
  likes: 12,
  name: "Tool Holder",
  slug: "tool-holder",
  userId: BASE.split("/")[2],
};

const emptyPagination = {
  currentLimit: 10 as const,
  limitOptions: [],
  nextHref: null,
  previousHref: null,
};

afterEach(() => {
  cleanup();
});

describe("LikedModelsResult", () => {
  it("renders the owner's models with pagination", () => {
    render(
      <LikedModelsResult
        base={BASE}
        pagination={emptyPagination}
        result={{
          items: [model],
          metadata: { hasNextPage: false, hasPreviousPage: false },
          type: "success",
        }}
        returnTo={BASE}
        values={values}
      />
    );

    expect(screen.getByText("Tool Holder")).toBeDefined();
    expect(
      screen.getByRole("navigation", { name: "Pagination limit control" })
    ).toBeDefined();
  });

  it("offers both ways out when a search and filters are active", () => {
    render(
      <LikedModelsResult
        base={BASE}
        pagination={emptyPagination}
        result={{ message: "There are no Models", type: "empty" }}
        returnTo={BASE}
        values={{
          ...values,
          category: "tools",
          query: "wrench",
          sort: "popular",
        }}
      />
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "No matching models" })
    ).toBeDefined();
    expect(screen.getByText('No liked models match "wrench".')).toBeDefined();
    // Clearing the search keeps the category and the sort it was refined under.
    expect(
      screen.getByRole("link", { name: "Clear search" }).getAttribute("href")
    ).toBe(`${BASE}?category=tools&sort=popular`);
    // Resetting the filters keeps the search term.
    expect(
      screen.getByRole("link", { name: "Reset filters" }).getAttribute("href")
    ).toBe(`${BASE}?query=wrench`);
  });

  it("offers only a filter reset when there is no search term", () => {
    render(
      <LikedModelsResult
        base={BASE}
        pagination={emptyPagination}
        result={{ message: "There are no Models", type: "empty" }}
        returnTo={BASE}
        values={{ ...values, category: "tools" }}
      />
    );

    expect(screen.queryByRole("link", { name: "Clear search" })).toBeNull();
    expect(
      screen.getByRole("link", { name: "Reset filters" }).getAttribute("href")
    ).toBe(BASE);
  });

  it("throws the paginated error message for the route error boundary", () => {
    const errorSpy = spyOn(console, "error").mockImplementation(
      () => undefined
    );

    expect(() =>
      render(
        <LikedModelsResult
          base={BASE}
          pagination={emptyPagination}
          result={{
            message: "Something went wrong. Please try again later.",
            type: "error",
          }}
          returnTo={BASE}
          values={values}
        />
      )
    ).toThrow("Something went wrong. Please try again later.");

    errorSpy.mockRestore();
  });
});
