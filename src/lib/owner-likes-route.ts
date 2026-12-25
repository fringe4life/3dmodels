import type { Route } from "next";

import { parseUserId } from "@/db/utils/user-id";

// oxlint-disable-next-line sonarjs/no-clear-text-protocols -- placeholder base for URL parsing; never fetched
const URL_BASE = "http://local.invalid";

const OWNER_LIKES_PATH = /^\/users\/(?<userId>[^/]+)\/likes$/u;

/**
 * `/users/{userId}/likes` with an optional query — the owner's liked models (#138).
 *
 * Shared UI cannot reach into a feature (`.fallowrc.json`), and the navbar's
 * avatar links here, so the shape and its check live in `src/lib`. A type
 * predicate rather than a cast, and the segment goes through `parseUserId`:
 * that brand claims existence only, because Better Auth owns the id's format
 * and a guess at it would be an auth outage on the next upgrade (ADR-0009).
 */
const isOwnerLikesRoute = (href: string): href is Route => {
  try {
    const url = new URL(href, URL_BASE);

    if (url.origin !== URL_BASE) {
      return false;
    }

    const userId = OWNER_LIKES_PATH.exec(url.pathname)?.groups?.userId;
    return Boolean(userId && parseUserId(userId));
  } catch {
    return false;
  }
};

/** Pathname-only check, for a guard that already holds a pathname. */
const isOwnerLikesPath = (pathname: string): boolean =>
  isOwnerLikesRoute(pathname);

/**
 * The signed-in user's own liked models, or `undefined` when there is no id to
 * put in the path — a caller then renders no link rather than a broken one.
 */
const ownerLikesPath = (userId: string): Route | undefined => {
  const href = `/users/${userId}/likes`;
  return isOwnerLikesRoute(href) ? href : undefined;
};

export { isOwnerLikesPath, ownerLikesPath };
