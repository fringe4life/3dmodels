import { and, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { likes } from "@/db/schema/likes";
import { models } from "@/db/schema/models";
import type { ModelSlug, UserId } from "@/db/types";
import type { Prettify } from "@/types";

import type { HasLiked, Likes } from "../types";

type ToggleLikeResult = Prettify<Likes & HasLiked>;

export const toggleLikeForModel = async (
  userId: UserId,
  slug: ModelSlug
): Promise<ToggleLikeResult> =>
  await db.transaction(async (tx) => {
    const [removed] = await tx
      .delete(likes)
      .where(and(eq(likes.userId, userId), eq(likes.modelSlug, slug)))
      .returning({ id: likes.id });

    const hasLiked = removed === undefined;

    if (hasLiked) {
      await tx.insert(likes).values({
        modelSlug: slug,
        userId,
      });
    }

    const delta = hasLiked ? 1 : -1;

    const [updated] = await tx
      .update(models)
      .set({ likes: sql`likes + ${delta}` })
      .where(eq(models.slug, slug))
      .returning({ likes: models.likes });

    return {
      hasLiked,
      likes: updated?.likes ?? 0,
    };
  });
