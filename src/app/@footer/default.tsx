import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";

import {
  MOBILE_SIGN_IN_LINK,
  PRIMARY_NAV_LINKS,
} from "@/components/navbar/constants";
import { HasAuthSuspense } from "@/lib/auth/has-auth";
import { getCurrentYear } from "@/lib/date";

import * as styles from "./footer.css";

const FooterDefault = async () => {
  const currentYear = await getCurrentYear();

  return (
    <ViewTransition name="main-footer">
      <footer className={styles.footer}>
        <div className={styles.inner}>
          <Link aria-label="Go to the PrintForge homepage" href="/" prefetch>
            <Image
              alt=""
              className={styles.logo}
              height={520}
              src="/printforge-logo.svg"
              unoptimized
              width={2470}
            />
          </Link>
          <nav aria-label="Footer navigation" className={styles.navigation}>
            <ul className={styles.links}>
              {PRIMARY_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    className={styles.link}
                    href={link.href}
                    prefetch={"prefetch" in link ? link.prefetch : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <HasAuthSuspense
                fallback={
                  <li>
                    <Link
                      className={styles.link}
                      href={MOBILE_SIGN_IN_LINK.href}
                      prefetch={MOBILE_SIGN_IN_LINK.prefetch}
                    >
                      {MOBILE_SIGN_IN_LINK.label}
                    </Link>
                  </li>
                }
              >
                {(auth) =>
                  auth.isAuthenticated ? null : (
                    <li>
                      <Link
                        className={styles.link}
                        href={MOBILE_SIGN_IN_LINK.href}
                        prefetch={MOBILE_SIGN_IN_LINK.prefetch}
                      >
                        {MOBILE_SIGN_IN_LINK.label}
                      </Link>
                    </li>
                  )
                }
              </HasAuthSuspense>
            </ul>
          </nav>
          <p className={styles.copyright}>&copy; {currentYear} PrintForge</p>
        </div>
      </footer>
    </ViewTransition>
  );
};

export default FooterDefault;
