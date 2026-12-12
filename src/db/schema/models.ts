import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { CATEGORY_SLUGS } from "@/db/categories";
import { UUID_V7_LENGTH } from "@/db/constants";
import { user } from "@/db/schema/auth";
import type { CategorySlug, ModelId, ModelSlug, UserId } from "@/db/types";
import { createId } from "@/db/utils/model-id";

export const categories = sqliteTable("categories", {
  displayName: text("display_name").notNull(),
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug", { enum: CATEGORY_SLUGS })
    .$type<CategorySlug>()
    .notNull()
    .unique(),
});

export const models = sqliteTable(
  "models",
  {
    categorySlug: text("category_slug", { enum: CATEGORY_SLUGS })
      .$type<CategorySlug>()
      .notNull()
      .references(() => categories.slug),
    dateAdded: integer("date_added", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    description: text("description").notNull(),
    id: text("id", { length: UUID_V7_LENGTH })
      .$type<ModelId>()
      .primaryKey()
      .$defaultFn(() => createId()),
    image: text("image").notNull(),
    likes: integer("likes").notNull().default(0),
    name: text("name").notNull().unique(),
    slug: text("slug").$type<ModelSlug>().notNull().unique(),
    userId: text("user_id")
      .$type<UserId>()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("models_date_added_id_idx").on(table.dateAdded, table.id),
    index("models_likes_id_idx").on(table.likes, table.id),
    index("models_name_id_idx").on(table.name, table.id),
    index("models_category_date_added_id_idx").on(
      table.categorySlug,
      table.dateAdded,
      table.id,
    ),
    index("models_category_likes_id_idx").on(
      table.categorySlug,
      table.likes,
      table.id,
    ),
    index("models_category_name_id_idx").on(
      table.categorySlug,
      table.name,
      table.id,
    ),
  ],
);

export type DbCategory = typeof categories.$inferSelect;
export type Model = typeof models.$inferSelect;
