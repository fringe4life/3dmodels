import type { SQL } from "drizzle-orm";
import { and, eq, like, or, sql } from "drizzle-orm";

import { models } from "@/db/schema/models";
import type { CategorySlug } from "@/db/types";
import type { Maybe } from "@/types";

const buildModelsWhere = (
  searchPattern: Exclude<Maybe<string>, null>,
  category: Exclude<Maybe<CategorySlug>, null>
): SQL | undefined => {
  const conditions: SQL[] = [];

  if (searchPattern !== undefined && searchPattern !== "") {
    const search = or(
      like(sql`${models.name} COLLATE NOCASE`, searchPattern),
      like(sql`${models.description} COLLATE NOCASE`, searchPattern)
    );
    if (search !== undefined) {
      conditions.push(search);
    }
  }

  if (category) {
    conditions.push(eq(models.categorySlug, category));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
};

export { buildModelsWhere };
