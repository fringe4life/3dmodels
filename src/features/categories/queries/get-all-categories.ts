import { db } from "@/db";
import type { DbCategory } from "@/db/schema/models";
import { tryCatch, unwrap } from "@/utils/try-catch";

export const getAllCategories = async (): Promise<DbCategory[]> =>
  unwrap(
    await tryCatch(() => db.query.categories.findMany()),
    "Failed to load categories"
  );
