import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";

import { db } from "@/db";
import type { Model } from "@/db/schema/models";
import { categories, models } from "@/db/schema/models";
import type { ModelSlug } from "@/db/types";
import type { Prettify } from "@/types";
import { tryCatch, unwrap } from "@/utils/try-catch";

/**
 * Detail row for one model. The category label comes from the joined
 * `categories.display_name`, so the page never renders a slug.
 */
type ModelDetail = Prettify<
  Omit<Model, "categorySlug" | "id" | "userId"> & {
    categoryDisplayName: string;
  }
>;

export const getModelBySlug = cache(
  async (slug: ModelSlug): Promise<ModelDetail> => {
    "use cache";

    cacheTag("models", `model-${slug}`);
    cacheLife("max");

    const result = await tryCatch(() =>
      db
        .select({
          categoryDisplayName: categories.displayName,
          dateAdded: models.dateAdded,
          description: models.description,
          image: models.image,
          likes: models.likes,
          name: models.name,
          slug: models.slug,
        })
        .from(models)
        .innerJoin(categories, eq(models.categorySlug, categories.slug))
        .where(eq(models.slug, slug))
        .limit(1)
    );
    const [model] = unwrap(result, "Model not found");
    if (model === undefined) {
      throw new Error("Model not found");
    }

    return model;
  }
);
