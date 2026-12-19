import { FaSignInAlt } from "react-icons/fa";
import { HasAuthSuspense } from "@/lib/auth/has-auth";
import { AuthButtons } from "./auth-buttons";
import { Avatar } from "./avatar";
import { MOBILE_SIGN_IN_LINK } from "./constants";
import * as styles from "./mobile-nav.css";
import { MobileNavLink } from "./mobile-nav-link";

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
            <Avatar user={{ image: auth.user.image, name: auth.user.name }} />
          </AuthButtons>
        </div>
      ) : (
        <MobileSignInLink />
      )
    }
  </HasAuthSuspense>
);

export { MobileAuthAction };
