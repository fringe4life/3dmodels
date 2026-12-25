import Link from "next/link";
import { FaArrowRight, FaLock } from "react-icons/fa";

import { LikedState } from "@/features/models/likes/components/liked-state";
import { DEFAULT_LISTING_HREF } from "@/features/models/utils/listing-path";

import { buttonRecipe } from "@/components/button-recipe.css";
import * as styles from "@/features/models/likes/components/liked-state.css";

const LikesForbidden = () => (
  <div className={styles.area}>
    <LikedState
      actions={
        <Link
          className={buttonRecipe({ variant: "primary" })}
          href={DEFAULT_LISTING_HREF}
        >
          Browse 3D models
          <FaArrowRight aria-hidden="true" className={styles.iconAction} />
        </Link>
      }
      description="Liked models are private to the account that saved them."
      icon={<FaLock aria-hidden="true" className={styles.iconMuted} />}
      title="These are not your liked models"
    />
  </div>
);

export default LikesForbidden;
