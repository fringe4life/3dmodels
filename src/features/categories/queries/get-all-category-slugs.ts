import { db } from "@/db";
import { tryCatch, unwrap } from "@/utils/try-catch";

import type { CategoryName } from "../types";

export const getAllCategorySlugs = async (): Promise<CategoryName[]> => {
  const data = unwrap(
    await tryCatch(() =>
      db.query.categories.findMany({
        columns: {
          slug: true,
        },
      })
    ),
    "Failed to fetch category slugs from database"
  );

  return data.map((category) => ({ categoryName: category.slug }));
};
