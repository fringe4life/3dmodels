import { css, cx } from "@styled-system/css";
import { square, visuallyHidden } from "@styled-system/patterns";
import { FaSignInAlt } from "react-icons/fa";
import { buttonRecipe } from "@/components/button-recipe.css";
import { NavLink } from "@/components/nav-link/nav-link";

const SignInNavLink = () => (
  <NavLink
    borderPosition="bottom"
    className={cx(
      buttonRecipe({ size: "md", variant: "ghost" }),
      css({ "&:not([aria-current])": { color: "text.muted" } }),
    )}
    href="/signin"
    matchStrategy="endsWith"
    prefetch
    skeletonCh={3}
  >
    <span className={visuallyHidden()}>Sign In</span>
    <FaSignInAlt aria-hidden className={square({ size: 5 })} />
  </NavLink>
);

export { SignInNavLink };
