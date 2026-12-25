import type { SQL } from "drizzle-orm";
import { and, eq, getTableColumns } from "drizzle-orm";

import { db } from "@/db";
import { categories, models, type Model } from "@/db/schema/models";
import type { UserId } from "@/db/types";
import type { SortList } from "@/features/models/constants";
import { likedByOwner } from "@/features/models/likes/queries/liked-by-owner";
import type { PaginationType } from "@/lib/pagination/types";
import { createKeysetCursorPredicate } from "@/lib/pagination/utils/create-keyset-cursor";
import { toEffectivePagination } from "@/lib/pagination/utils/to-effective-pagination";
import type { List, Prettify } from "@/types";

import type {
  CategoryFilter,
  ModelWithCategory,
  QueryPagination,
  SearchPattern,
} from "../types";
import {
  orderByForSort,
  sortColumnForSort,
  sortDirectionForSort,
} from "../utils/order-for-sort";
import { buildModelsWhere } from "./build-models-where";

type GetModelsListParams = Prettify<
  SearchPattern &
    CategoryFilter & {
      pagination: QueryPagination;
      sort: SortList;
      /**
       * The owner whose liked rows this page may contain. Omitted, the page is
       * the public catalog; set, the same keyset page is taken over that
       * owner's likes instead (#148).
       */
      likedBy?: UserId;
    }
>;

interface ModelsListPage {
  items: List<ModelWithCategory>;
  pagination: PaginationType;
}

type CursorRow = Pick<Model, "dateAdded" | "likes" | "name">;

const sortValueFromRow = (sort: SortList, row: CursorRow) => {
  switch (sort) {
    case "popular": {
      return row.likes;
    }
    case "recent": {
      return row.dateAdded;
    }
    case "alphabetic": {
      return row.name;
    }
    default: {
      return sort satisfies never;
    }
  }
};

const getCursorRow = async (
  cursorId: NonNullable<QueryPagination["cursor"]>
): Promise<CursorRow | undefined> => {
  const [row] = await db
    .select({
      dateAdded: models.dateAdded,
      likes: models.likes,
      name: models.name,
    })
    .from(models)
    .where(eq(models.id, cursorId))
    .limit(1);

  return row;
};

const getModelsList = async ({
  searchPattern,
  category,
  pagination: { limit, cursor, direction },
  sort,
  likedBy,
}: GetModelsListParams): Promise<ModelsListPage> => {
  const take = limit + 1;
  const filter = buildModelsWhere(searchPattern, category);
  const cursorRow = cursor ? await getCursorRow(cursor) : undefined;
  const pagination = toEffectivePagination({
    cursor: cursor ?? "",
    cursorRowExists: cursorRow !== undefined,
    direction,
    limit,
  });
  const sortDirection = sortDirectionForSort(sort, pagination.direction);
  let keyset: SQL | undefined;

  if (cursor && cursorRow) {
    keyset = createKeysetCursorPredicate({
      cursorId: cursor,
      idColumn: models.id,
      idDirection: sortDirection,
      sortColumn: sortColumnForSort(sort),
      sortDirection,
      sortValue: sortValueFromRow(sort, cursorRow),
    });
  }

  // `and` drops the absent parts: catalog reads pass no `likedBy`, and a first
  // page has no keyset, so each listing gets exactly the conditions it asked for.
  const whereClause = and(
    filter,
    likedBy === undefined ? undefined : likedByOwner(likedBy),
    keyset
  );

  // `categories` is joined so cards show the stored display name; the FK is on
  // `models.category_slug`, so the inner join cannot drop a row.
  const items = await db
    .select({
      ...getTableColumns(models),
      categoryDisplayName: categories.displayName,
    })
    .from(models)
    .innerJoin(categories, eq(models.categorySlug, categories.slug))
    .where(whereClause)
    .orderBy(...orderByForSort(sort, pagination.direction))
    .limit(take);

  return { items, pagination };
};

export { getModelsList };
