import { ViewTransition } from "react";

import { OfflineBanner } from "@/components/offline-indicator";

import { MOBILE_NAVIGATION_ID } from "./constants";
import { DesktopNav } from "./desktop-nav";
import { MobileMenuButton } from "./mobile-menu-button";
import { MobileNavPopover } from "./mobile-nav-popover";
import { NavbarLogo } from "./navbar-logo";

import * as styles from "./navbar.css";

const Navbar = () => (
  <ViewTransition name="main-header">
    <header className={styles.shell}>
      <nav aria-label="Primary navigation" className={styles.navigation}>
        <NavbarLogo />
        <div className={styles.actions}>
          <OfflineBanner />
          <DesktopNav />
          <MobileMenuButton navigationId={MOBILE_NAVIGATION_ID} />
        </div>
      </nav>
      <MobileNavPopover navigationId={MOBILE_NAVIGATION_ID} />
    </header>
  </ViewTransition>
);

export { Navbar };
