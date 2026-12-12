import { account, session, user, verification } from "@/db/schema/auth";
import { likes } from "@/db/schema/likes";
import { categories, models } from "@/db/schema/models";

export const schema = {
  account,
  categories,
  likes,
  models,
  session,
  user,
  verification,
};
