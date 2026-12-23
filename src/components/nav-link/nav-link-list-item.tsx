import type { NavLinkProps } from "./nav-link";
import { NavLink } from "./nav-link";

import * as styles from "./nav-link.css";

type NavLinkListItemProps = NavLinkProps & {
  liClassName?: string;
};

const NavLinkListItem = ({
  liClassName = styles.item,
  ...navLinkProps
}: NavLinkListItemProps) => (
  <li className={liClassName}>
    <NavLink {...navLinkProps} />
  </li>
);

export { NavLinkListItem };
