import { NavLinkListItem } from "@/components/nav-link/nav-link-list-item";
import { PRIMARY_NAV_LINKS } from "./constants";
import * as styles from "./navbar.css";
import { NavbarAuthSlot } from "./navbar-auth-slot";

const DesktopNav = () => (
  <ul className={styles.desktop}>
    {PRIMARY_NAV_LINKS.map(({ label, ...linkConfig }) => (
      <NavLinkListItem
        borderPosition="bottom"
        key={linkConfig.href}
        {...linkConfig}
      >
        {label}
      </NavLinkListItem>
    ))}
    <li className={styles.desktopAuth}>
      <NavbarAuthSlot variant="desktop" />
    </li>
  </ul>
);

export { DesktopNav };
