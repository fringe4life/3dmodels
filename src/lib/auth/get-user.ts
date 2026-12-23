import { navigation } from "next/cache";
import { headers } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";

import { parseUserId } from "@/db/utils/user-id";
import { auth } from "@/lib/auth";
import type {
  AuthenticatedState,
  UnauthenticatedState,
  UserAuthState,
} from "@/lib/auth/types";
import { tryCatch } from "@/utils/try-catch";

const getUser = cache(async (): Promise<UserAuthState> => {
  // Keep session out of App Shell and out of default <Link prefetch> so
  // ensureStatic "shell" | "prefetch" routes stay statically prerenderable.
  // High-intent links use prefetch="navigation" to opt back into this work.
  await navigation();
  await connection();
  const result = await tryCatch(
    async () =>
      await auth.api.getSession({
        headers: await headers(),
      })
  );

  if (result.error !== null || result.data === null) {
    return { isAuthenticated: false } satisfies UnauthenticatedState;
  }

  const session = result.data;
  const userId = parseUserId(session.user.id ?? "");

  if (userId === undefined) {
    return { isAuthenticated: false } satisfies UnauthenticatedState;
  }

  return {
    isAuthenticated: true,
    user: { ...session.user, id: userId },
  } satisfies AuthenticatedState;
});

export { getUser };
