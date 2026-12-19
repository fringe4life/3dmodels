import type { ReactNode } from "react";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { NavLink } from "@/components/nav-link/nav-link";
import * as styles from "./mobile-nav.css";
import type { NavbarNavLinkConfig } from "./types";

interface MobileNavLinkProps extends NavbarNavLinkConfig {
  className?: string;
  leadingIcon?: ReactNode;
  showExternalIcon?: boolean;
}

const MobileNavLink = ({
  label,
  leadingIcon,
  showExternalIcon = true,
  className,
  borderPosition = "left",
  closePopoverOnClick = true,
  ...linkConfig
}: MobileNavLinkProps) => (
  <NavLink
    {...linkConfig}
    borderPosition={borderPosition}
    className={`${leadingIcon ? styles.leading : styles.trailing} ${className ?? ""}`}
    closePopoverOnClick={closePopoverOnClick}
  >
    {leadingIcon}
    <span>{label}</span>
    {showExternalIcon ? (
      <FaArrowUpRightFromSquare
        aria-hidden="true"
        className={styles.externalIcon}
      />
    ) : null}
  </NavLink>
);

export { MobileNavLink };
