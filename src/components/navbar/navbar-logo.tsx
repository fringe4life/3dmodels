import Image from "next/image";
import Link from "next/link";
import * as styles from "./navbar.css";

const NavbarLogo = () => (
  <Link aria-label="Go to the printforge homepage" href="/" prefetch>
    <div className={styles.logo}>
      <Image
        alt="PrintForge Logo"
        className={styles.wordmark}
        height={520}
        priority
        src="/printforge-logo.svg"
        unoptimized
        width={2470}
      />
      <Image
        alt="PrintForge Logo"
        className={styles.icon}
        height={172}
        priority
        src="/printforge-logo-icon.svg"
        unoptimized
        width={199}
      />
    </div>
  </Link>
);

export { NavbarLogo };
