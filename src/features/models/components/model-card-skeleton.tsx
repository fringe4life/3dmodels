import { Skeleton } from "@/components/skeleton";
import { HeartButtonSkeleton } from "@/features/models/likes/components/heart-button-skeleton";

import * as card from "./card-parts.css";
import {
  modelCardContainer,
  modelCardDescription,
  modelCardMedia,
  modelCardMeta,
  modelCardSkeletonLine,
  modelCardSkeletonSurface,
  modelCardSkeletonTitle,
  modelCardTitle,
} from "./model-card.css";
import { vars } from "@/styles/theme.css";

const ModelCardSkeleton = () => (
  <div aria-hidden="true" className={modelCardContainer}>
    <div className={modelCardSkeletonSurface}>
      <Skeleton className={modelCardMedia} color={vars.colors["bg.muted"]} />

      <div className={modelCardTitle}>
        <Skeleton
          className={modelCardSkeletonTitle}
          color={vars.colors["bg.muted"]}
        />
      </div>

      <div className={modelCardDescription}>
        <div className={card.skeletonLines}>
          <Skeleton
            className={modelCardSkeletonLine}
            color={vars.colors["bg.muted"]}
          />
          <Skeleton
            className={modelCardSkeletonLine}
            color={vars.colors["bg.muted"]}
          />
        </div>
      </div>

      <div className={modelCardMeta}>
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
);

export { ModelCardSkeleton };
