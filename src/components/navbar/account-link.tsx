import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import * as styles from "./auth.css";

interface AccountLinkProps {
  children: ReactNode;
  /** The owner's own liked models; absent, the avatar stays a plain mark. */
  href: Route | undefined;
}

/**
 * The avatar is the way into your likes — the account row has no menu to hang
 * an entry from, and a second nav item would show a sign-in wall to guests.
 */
const AccountLink = ({ children, href }: AccountLinkProps): ReactNode => {
  if (href === undefined) {
    return children;
  }

  return (
    <Link
      aria-label="Your liked models"
      className={styles.accountLink}
      href={href}
    >
      {children}
    </Link>
  );
};

export { AccountLink };
