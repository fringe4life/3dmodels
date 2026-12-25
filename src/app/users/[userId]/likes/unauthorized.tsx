import Link from "next/link";
import { FaSignInAlt, FaUserCircle } from "react-icons/fa";

import { LikedState } from "@/features/models/likes/components/liked-state";

import { buttonRecipe } from "@/components/button-recipe.css";
import * as styles from "@/features/models/likes/components/liked-state.css";

/**
 * What a guest sees. `unauthorized()` throws to this file, so no rail, no
 * counts and no model rows are rendered for a session that has none.
 */
const LikesUnauthorized = () => (
  <div className={styles.area}>
    <LikedState
      actions={
        <Link className={buttonRecipe({ variant: "primary" })} href="/signin">
          Sign in
          <FaSignInAlt aria-hidden="true" className={styles.iconAction} />
        </Link>
      }
      description="Liked models belong to the account that saved them."
      icon={<FaUserCircle aria-hidden="true" className={styles.iconMuted} />}
      title="Sign in to see your liked models"
    />
  </div>
);

export default LikesUnauthorized;
