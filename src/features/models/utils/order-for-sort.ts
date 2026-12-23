import { asc, desc } from "drizzle-orm";

import { models } from "@/db/schema/models";
import type { SortList } from "@/features/models/constants";
import type { Direction, SortDirection } from "@/lib/pagination/types";

const isReversed = (direction: Direction): boolean => direction === "backward";

const orderByForSort = (sort: SortList, direction: Direction = "forward") => {
  const reverse = isReversed(direction);

  switch (sort) {
    case "popular": {
      return reverse
        ? ([asc(models.likes), asc(models.id)] as const)
        : ([desc(models.likes), desc(models.id)] as const);
    }
    case "recent": {
      return reverse
        ? ([asc(models.dateAdded), asc(models.id)] as const)
        : ([desc(models.dateAdded), desc(models.id)] as const);
    }
    case "alphabetic": {
      return reverse
        ? ([desc(models.name), desc(models.id)] as const)
        : ([asc(models.name), asc(models.id)] as const);
    }
    default: {
      return sort satisfies never;
    }
  }
};

const sortColumnForSort = (sort: SortList) => {
  switch (sort) {
    case "popular": {
      return models.likes;
    }
    case "recent": {
      return models.dateAdded;
    }
    case "alphabetic": {
      return models.name;
    }
    default: {
      return sort satisfies never;
    }
  }
};

const sortDirectionForSort = (
  sort: SortList,
  direction: Direction = "forward"
): SortDirection => {
  const reverse = isReversed(direction);

  switch (sort) {
    case "popular":
    case "recent": {
      return reverse ? "asc" : "desc";
    }
    case "alphabetic": {
      return reverse ? "desc" : "asc";
    }
    default: {
      return sort satisfies never;
    }
  }
};

export { orderByForSort, sortColumnForSort, sortDirectionForSort };
