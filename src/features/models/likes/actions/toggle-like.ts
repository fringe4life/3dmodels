"use server";

import { returnValidationErrors } from "next-safe-action";
import { maxLength, minLength, object, pipe, string } from "valibot";
import { isModelSlug } from "@/db/utils/model-slug";
import { toggleLikeForModel } from "@/features/models/likes/dal/toggle-like";
import { authActionClient, formDataInput } from "@/lib/safe-action";
import { invalidateAllModels } from "@/utils/cache-invalidation";

const likeSchema = object({
  slug: pipe(
    string(),
    minLength(1, "Model slug is required"),
    maxLength(255, "Model slug is too long"),
  ),
});

/**
 * Toggle like for a model, then expire the shared `"models"` cache tag.
 *
 * Every cached listing and detail entry expires, because likes feed both the
 * displayed count and `sort=popular` order. A narrower split is tracked in #289.
 */
const toggleLike = authActionClient
  .inputSchema(formDataInput(likeSchema))
  .stateAction(async ({ ctx: { user }, parsedInput: { slug } }) => {
    // The hidden input is client-supplied, so it cannot be cast: it has to pass
    // the same guard the detail route uses before it can become a `ModelSlug`.
    if (!isModelSlug(slug)) {
      returnValidationErrors(likeSchema, {
        slug: { _errors: ["Unknown model"] },
      });
    }

    const result = await toggleLikeForModel(user.id, slug);
    invalidateAllModels();
    return result;
  });

export { toggleLike };
