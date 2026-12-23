import { cacheLife } from "next/cache";

/**
 * Cached function to get the current year
 * This prevents issues with new Date() in Server Components during static generation
 * The cache will be invalidated once per day
 */

// oxlint-disable-next-line require-await -- `use cache` requires an async function
export async function getCurrentYear() {
  "use cache: remote";
  cacheLife("days");

  return new Date().getFullYear();
}
