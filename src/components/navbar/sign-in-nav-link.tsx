import { FaSignInAlt } from "react-icons/fa";

import { NavLink } from "@/components/nav-link/nav-link";

import * as styles from "./auth.css";
import { buttonRecipe } from "@/components/button-recipe.css";
import { visuallyHidden } from "@/styles/layout.css";

const SignInNavLink = () => (
  <NavLink
    borderPosition="bottom"
    className={buttonRecipe({ size: "md", variant: "ghost" })}
    href="/signin"
    matchStrategy="endsWith"
    prefetch
    skeletonCh={3}
  >
    <span className={visuallyHidden}>Sign In</span>
    <FaSignInAlt aria-hidden className={styles.icon} />
  </NavLink>
);

export { SignInNavLink };
