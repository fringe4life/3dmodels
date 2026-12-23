import { PRIMARY_NAV_LINKS } from "./constants";
import { MobileNavLink } from "./mobile-nav-link";
import { NavbarAuthSlot } from "./navbar-auth-slot";

import * as styles from "./mobile-nav.css";

interface MobileNavPopoverProps {
  navigationId: string;
}

const MobileNavPopover = ({ navigationId }: MobileNavPopoverProps) => (
  <div className={styles.popover} id={navigationId} popover="auto">
    <div className={styles.header}>
      <span className={styles.title}>Navigate</span>
    </div>
    <nav aria-label="Mobile navigation">
      <ul className={styles.list}>
        {PRIMARY_NAV_LINKS.map((linkConfig) => (
          <li key={linkConfig.href}>
            <MobileNavLink {...linkConfig} />
          </li>
        ))}
        <li className={styles.authItem}>
          <NavbarAuthSlot variant="mobile" />
        </li>
      </ul>
    </nav>
  </div>
);

export { MobileNavPopover };
