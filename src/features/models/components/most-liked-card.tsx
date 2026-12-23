import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { Pill } from "@/components/pill";
import { toggleLike } from "@/features/models/likes/actions/toggle-like";
import { HeartButtonClient } from "@/features/models/likes/components/heart-button-client";
import type { ModelWithLikeStatus } from "@/features/models/types";
import { modelDetailHref } from "@/features/models/utils/back-link-from-search-params";
import type { IsAuthenticated } from "@/lib/auth/types";
import { PLACEHOLDER_IMAGE_SRC } from "@/lib/placeholder-image";
import type { Prettify } from "@/types";

import * as card from "./card-parts.css";
import {
  cardContainerClassName,
  cardSurfaceClassName,
  copyClassName,
  descriptionClassName,
  MOST_LIKED_IMAGE_SIZES,
  mediaClassName,
  metaClassName,
  titleClassName,
} from "./most-liked.css";

type MostLikedCardProps = Prettify<
  IsAuthenticated & {
    model: ModelWithLikeStatus;
    returnTo: Route;
  }
>;

/**
 * Ranked row card — the catalogue card's anatomy on its own container, so it
 * splits into thumb + copy while it has room and stacks when it does not.
 * Rank is carried by order and the like count; no numeral is drawn.
 */
const MostLikedCard = ({
  isAuthenticated,
  model: {
    categoryDisplayName,
    description,
    hasLiked,
    image,
    likes,
    name,
    slug,
  },
  returnTo,
}: MostLikedCardProps) => (
  <li className={cardContainerClassName}>
    <article className={cardSurfaceClassName}>
      <div className={mediaClassName}>
        <Image
          alt={name}
          className={card.image}
          fill
          sizes={MOST_LIKED_IMAGE_SIZES}
          src={image || PLACEHOLDER_IMAGE_SRC}
        />
      </div>
      <div className={copyClassName}>
        <h3 className={titleClassName}>
          <Link
            className={card.titleLink}
            href={modelDetailHref(slug, returnTo)}
          >
            {name}
            <span className={card.linkOverlay} />
          </Link>
        </h3>
        <p className={descriptionClassName}>{description}</p>
        <div className={metaClassName}>
          <div className={card.category}>
            <Pill>{categoryDisplayName}</Pill>
          </div>
          <div className={card.likeRow}>
            <HeartButtonClient
              hasLiked={hasLiked}
              isAuthenticated={isAuthenticated}
              likes={likes}
              slug={slug}
              toggleAction={toggleLike}
            />
          </div>
        </div>
      </div>
    </article>
  </li>
);

export { MostLikedCard };
