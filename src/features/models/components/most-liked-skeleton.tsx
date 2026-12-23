import { Skeleton } from "@/components/skeleton";
import { MOST_LIKED_LIMIT } from "@/features/models/constants";
import { HeartButtonSkeleton } from "@/features/models/likes/components/heart-button-skeleton";

import * as card from "./card-parts.css";
import {
  cardContainerClassName,
  cardSurfaceClassName,
  copyClassName,
  descriptionClassName,
  listClassName,
  mediaClassName,
  metaClassName,
  mostLikedSkeletonLine,
  mostLikedSkeletonTitle,
  titleClassName,
} from "./most-liked.css";
import { vars } from "@/styles/theme.css";

const SKELETON_SLOTS = Array.from(
  { length: MOST_LIKED_LIMIT },
  (_, index) => `most-liked-slot-${index}`
);

/** Matches the card's own grid, so the cached row swaps in without moving. */
const MostLikedSkeletonCard = () => (
  <li aria-hidden="true" className={cardContainerClassName}>
    <div className={cardSurfaceClassName}>
      <Skeleton className={mediaClassName} color={vars.colors["bg.muted"]} />

      <div className={copyClassName}>
        <div className={titleClassName}>
          <Skeleton
            className={mostLikedSkeletonTitle}
            color={vars.colors["bg.muted"]}
          />
        </div>

        <div className={descriptionClassName}>
          <div className={card.skeletonLines}>
            <Skeleton
              className={mostLikedSkeletonLine}
              color={vars.colors["bg.muted"]}
            />
            <Skeleton
              className={mostLikedSkeletonLine}
              color={vars.colors["bg.muted"]}
            />
          </div>
        </div>

        <div className={metaClassName}>
          <div className={card.category}>
            <Skeleton
              className={card.skeletonCategory}
              color={vars.colors["bg.muted"]}
            />
          </div>
          <div className={card.likeRow}>
            <HeartButtonSkeleton />
          </div>
        </div>
      </div>
    </div>
  </li>
);

const MostLikedSkeleton = () => (
  <ul className={listClassName}>
    {SKELETON_SLOTS.map((slot) => (
      <MostLikedSkeletonCard key={slot} />
    ))}
  </ul>
);

export { MostLikedSkeleton };
