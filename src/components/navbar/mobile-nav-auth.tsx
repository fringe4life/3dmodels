import { FaSignInAlt } from "react-icons/fa";

import { HasAuthSuspense } from "@/lib/auth/has-auth";
import { ownerLikesPath } from "@/lib/owner-likes-route";

import { AccountLink } from "./account-link";
import { AuthButtons } from "./auth-buttons";
import { Avatar } from "./avatar";
import { MOBILE_SIGN_IN_LINK } from "./constants";
import { MobileNavLink } from "./mobile-nav-link";

import * as styles from "./mobile-nav.css";

const MobileSignInLink = () => (
  <MobileNavLink
    {...MOBILE_SIGN_IN_LINK}
    leadingIcon={
      <span className={styles.badge}>
        <FaSignInAlt aria-hidden="true" className={styles.signInIcon} />
      </span>
    }
    showExternalIcon={false}
  />
);

const MobileAuthAction = () => (
  <HasAuthSuspense fallback={<MobileSignInLink />}>
    {(auth) =>
      auth.isAuthenticated ? (
        <div className={styles.account}>
          <span className={styles.accountLabel}>Account</span>
          <AuthButtons transitionName="navbar-sign-out-mobile">
            <AccountLink href={ownerLikesPath(auth.user.id)}>
              <Avatar user={{ image: auth.user.image, name: auth.user.name }} />
            </AccountLink>
          </AuthButtons>
        </div>
      ) : (
        <MobileSignInLink />
      )
    }
  </HasAuthSuspense>
);

export { MobileAuthAction };
