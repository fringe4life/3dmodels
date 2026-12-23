"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

import { Suspend } from "../suspend";
import { NavLinkSkeleton } from "./nav-link-skeleton";
import type {
  BorderPosition,
  MatchStrategy,
  NextLinkComponentProps,
} from "./types";

import * as styles from "./nav-link.css";

export type NavLinkProps = NextLinkComponentProps &
  Partial<BorderPosition> &
  Partial<MatchStrategy> & {
    href: Route;
    /** Reserved width for the Suspense fallback; defaults to string `children` length. */
    skeletonCh?: number;
    /** Close the nearest ancestor popover when this link is activated. */
    closePopoverOnClick?: boolean;
  };

const hideContainingPopover = (element: Element) => {
  const popover = element.closest("[popover]");

  if (popover instanceof HTMLElement && "hidePopover" in popover) {
    popover.hidePopover();
  }
};

const getSkeletonCh = (children: ReactNode, skeletonCh?: number) => {
  if (skeletonCh !== undefined) {
    return skeletonCh;
  }

  if (typeof children === "string") {
    return children.length;
  }

  return 0;
};

const NavLinkInner = ({
  href,
  children,
  matchStrategy = "includes",
  borderPosition = "bottom",
  className,
  prefetch = false,
  closePopoverOnClick = false,
  onClick,
  ...linkProps
}: NavLinkProps) => {
  const pathname = usePathname();
  const isActive =
    matchStrategy === "endsWith"
      ? pathname.endsWith(href)
      : pathname.includes(href);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    if (closePopoverOnClick && !event.defaultPrevented) {
      hideContainingPopover(event.currentTarget);
    }
  };

  return (
    <Link
      {...linkProps}
      aria-current={isActive ? "page" : undefined}
      className={`${styles.link} ${className ?? ""}`}
      onClick={handleClick}
      {...(borderPosition === "bottom" && { "data-border-bottom": true })}
      href={href}
      prefetch={prefetch}
    >
      {children}
    </Link>
  );
};

/**
 * Client nav link with active-route styles. `usePathname()` runs inside an
 * internal `<Suspense>` boundary so shared nav can prerender with cacheComponents.
 */
const NavLink = ({
  skeletonCh,
  children,
  borderPosition = "bottom",
  className,
  ...linkProps
}: NavLinkProps) => {
  const textCh = getSkeletonCh(children, skeletonCh);

  return (
    <Suspend
      fallback={
        <NavLinkSkeleton
          borderPosition={borderPosition}
          ch={textCh ?? 8}
          className={className}
          variant={textCh === undefined ? "icon" : "text"}
        />
      }
    >
      <NavLinkInner
        borderPosition={borderPosition}
        className={className}
        {...linkProps}
      >
        {children}
      </NavLinkInner>
    </Suspend>
  );
};

export { NavLink };
