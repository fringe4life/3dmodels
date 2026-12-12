import { integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";
import { user } from "@/db/schema/auth";
import { models } from "@/db/schema/models";
import type { ModelSlug, UserId } from "@/db/types";

export const likes = sqliteTable(
  "likes",
  {
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    id: integer("id").primaryKey({ autoIncrement: true }),
    modelSlug: text("model_slug")
      .$type<ModelSlug>()
      .notNull()
      .references(() => models.slug, { onDelete: "cascade" }),
    userId: text("user_id")
      .$type<UserId>()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [unique("unique_user_model").on(table.userId, table.modelSlug)],
);

export type NewLike = typeof likes.$inferInsert;
