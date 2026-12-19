import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { Pill } from "@/components/pill";
import { toggleLike } from "@/features/models/likes/actions/toggle-like";
import { HeartButtonClient } from "@/features/models/likes/components/heart-button-client";
import type { IsAuthenticated } from "@/lib/auth/types";
import { PLACEHOLDER_IMAGE_SRC } from "@/lib/placeholder-image";
import type { Prettify } from "@/types";
import { sanitiseName } from "@/utils/sanitise-name";
import type { ModelWithLikeStatus } from "../types";
import * as card from "./card-parts.css";
import {
  MODEL_CARD_IMAGE_SIZES,
  modelCardContainer,
  modelCardDescription,
  modelCardEnter,
  modelCardExit,
  modelCardMedia,
  modelCardMeta,
  modelCardSurface,
  modelCardTitle,
} from "./model-card.css";

type ModelCardProps = Prettify<
  IsAuthenticated & {
    href: Route;
    model: ModelWithLikeStatus;
    priority?: boolean;
  }
>;

const ModelCard = ({
  href,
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
  priority,
}: ModelCardProps) => {
  const transitionSlug = sanitiseName(slug);

  return (
    <ViewTransition enter={modelCardEnter} exit={modelCardExit}>
      <div className={modelCardContainer}>
        <article className={modelCardSurface}>
          <ViewTransition name={`model-image-${transitionSlug}`}>
            <div className={modelCardMedia}>
              <Image
                alt={name}
                className={card.image}
                fill
                priority={priority}
                sizes={MODEL_CARD_IMAGE_SIZES}
                src={image || PLACEHOLDER_IMAGE_SRC}
              />
            </div>
          </ViewTransition>

          <ViewTransition name={`model-title-${transitionSlug}`}>
            <h2 className={modelCardTitle}>
              <Link className={card.titleLink} href={href}>
                {name}
                <span className={card.linkOverlay} />
              </Link>
            </h2>
          </ViewTransition>
          <p className={modelCardDescription}>{description}</p>
          <div className={modelCardMeta}>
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
        </article>
      </div>
    </ViewTransition>
  );
};

export { ModelCard };
