import type { Metadata } from "next";
import { forbidden, unauthorized } from "next/navigation";

import { ListingLayout } from "@/components/listing-layout/listing-layout";
import { parseUserId } from "@/db/utils/user-id";
import { CategoriesNav } from "@/features/categories/components/categories-nav";
import { getNavCategories } from "@/features/categories/queries/get-nav-categories";
import { LikedModelsView } from "@/features/models/likes/components/liked-models-view";
import { getLikedCounts } from "@/features/models/likes/dal/get-liked-counts";
import { likedSearchParamsCache } from "@/features/models/likes/search-params";
import { likedListingPath } from "@/features/models/likes/utils/liked-paths";
import { listingHref } from "@/features/models/utils/listing-serialize";
import { getUser } from "@/lib/auth/get-user";

/** Inherently blocking: the owner's collection is a per-session read. */
export const instant = false;

/**
 * Private by construction — one person's collection. No canonical, and no
 * indexing: `/users/` is also disallowed in `src/app/robots.ts`, but a disallow
 * only stops crawling, so the meta tag is the control that actually holds.
 */
export const metadata: Metadata = {
  description: "The 3D models you have liked, kept in one place.",
  robots: { follow: false, index: false },
  title: "Liked models",
};

const LikesPage = async ({
  params,
  searchParams,
}: PageProps<"/users/[userId]/likes">) => {
  // The segment is reachable by anyone; the collection is not. Ask the session
  // first, so a guest gets a sign-in path instead of a guessed-id answer.
  const auth = await getUser();

  if (!auth.isAuthenticated) {
    unauthorized();
  }

  const { userId: routeUserId } = await params;
  const userId = parseUserId(routeUserId);

  // Someone else's collection is not a 404: the route is real, the session is
  // wrong, and that is the answer (#138).
  if (userId === undefined || userId !== auth.user.id) {
    forbidden();
  }

  // The rail is filtered by query, not by path, so the page owns the active
  // entry — one pathname serves every filtered view of this listing.
  const { category } = likedSearchParamsCache.parse(await searchParams);
  const [categories, counts] = await Promise.all([
    getNavCategories(),
    getLikedCounts(userId),
  ]);
  const base = likedListingPath(userId);

  return (
    <ListingLayout
      sidebar={
        <CategoriesNav
          categories={categories}
          counts={counts}
          currentSlug={category ?? "all"}
          hrefFor={(slug) =>
            slug === "all" ? base : listingHref(base, { category: slug })
          }
        />
      }
    >
      <LikedModelsView
        base={base}
        counts={counts}
        searchParams={searchParams}
        userId={userId}
      />
    </ListingLayout>
  );
};

export default LikesPage;
