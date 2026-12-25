import { cacheLife, cacheTag } from "next/cache";

import type { DbCategory } from "@/db/schema/models";
import { getAllCategories } from "@/features/categories/queries/get-all-categories";

/**
 * The rows behind `CategoriesNav`: every category, in the order the table holds
 * them, from the shared cache.
 *
 * One read for every rail — the catalog's `@categories` slot and the owner
 * listing's sidebar — so the two can never disagree about the taxonomy, and a
 * new rail cannot forget the tag that keeps it honest.
 */
export const getNavCategories = async (): Promise<DbCategory[]> => {
  "use cache: remote";

  cacheLife("max");
  cacheTag("categories");

  return await getAllCategories();
};
