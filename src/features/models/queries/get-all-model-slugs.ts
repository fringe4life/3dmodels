import { db } from "@/db";
import type { Model } from "@/db/schema/models";
import type { Prettify } from "@/types";
import { tryCatch, unwrap } from "@/utils/try-catch";

type ModelSlugs = Prettify<Pick<Model, "slug">>[];

export const getAllModelSlugs = async (): Promise<ModelSlugs> =>
  unwrap(
    await tryCatch(() =>
      db.query.models.findMany({
        columns: {
          slug: true,
        },
      })
    ),
    "Failed to fetch all model slugs from database"
  );
