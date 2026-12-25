import Link from "next/link";
import { FaArrowRight, FaRegHeart } from "react-icons/fa";

import { DEFAULT_LISTING_HREF } from "@/features/models/utils/listing-path";

import {
  LIKED_BROWSE_LABEL,
  LIKED_EMPTY_DESCRIPTION,
  LIKED_EMPTY_TITLE,
} from "../constants";
import { LikedState } from "./liked-state";

import * as styles from "./liked-state.css";
import { buttonRecipe } from "@/components/button-recipe.css";

/**
 * First-time empty: the owner has liked nothing yet.
 *
 * Search, sort, category entries and pagination are all absent upstream, so
 * there is exactly one thing to do here and it is not a filter reset.
 */
const LikedModelsEmpty = () => (
  <LikedState
    actions={
      <Link
        className={buttonRecipe({ variant: "primary" })}
        href={DEFAULT_LISTING_HREF}
      >
        {LIKED_BROWSE_LABEL}
        <FaArrowRight aria-hidden="true" className={styles.iconAction} />
      </Link>
    }
    description={LIKED_EMPTY_DESCRIPTION}
    icon={<FaRegHeart aria-hidden="true" className={styles.iconHeart} />}
    title={LIKED_EMPTY_TITLE}
  />
);

export { LikedModelsEmpty };
