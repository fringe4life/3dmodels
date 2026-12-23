import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";

import { db } from "@/db";
import type { DbCategory } from "@/db/schema/models";
import type { CategorySlug } from "@/db/types";
import type { Maybe } from "@/types";
import { tryCatch } from "@/utils/try-catch";

type CategoryDetail = Maybe<Pick<DbCategory, "displayName">>;

export const getCategoryBySlug = cache(
  async (slug: CategorySlug): Promise<CategoryDetail> => {
    "use cache";
    cacheTag("categories", `category-${slug}`);
    cacheLife("max");

    const result = await tryCatch(() =>
      db.query.categories.findFirst({
        columns: {
          displayName: true,
        },
        where: { slug },
      })
    );

    if (result.error !== null) {
      throw new Error("Failed to load category");
    }

    if (result.data === null) {
      return null;
    }

    return result.data;
  }
);
