import { Skeleton } from "@/components/skeleton";
import type { Prettify } from "@/types";

import type { BorderPosition } from "./types";

import * as styles from "./nav-link.css";
import { vars } from "@/styles/theme.css";

type NavLinkSkeletonProps = Prettify<
  Partial<BorderPosition> & {
    ch: number;
    className?: string;
    variant?: "icon" | "text";
  }
>;

const NavLinkSkeleton = ({
  borderPosition = "bottom",
  ch,
  className,
  variant = "text",
}: NavLinkSkeletonProps) => {
  switch (variant) {
    case "icon": {
      return (
        <Skeleton
          className={`${styles.icon} ${className ?? ""}`}
          color={vars.colors["bg.muted"]}
        />
      );
    }
    case "text": {
      return (
        <Skeleton
          className={`${styles.text} ${borderPosition === "bottom" ? styles.bottom : ""} ${className ?? ""}`}
          color={vars.colors["bg.muted"]}
        >
          {/* One ch is the advance width of the font's zero glyph. */}
          <span className={styles.measure}>{"0".repeat(ch)}</span>
        </Skeleton>
      );
    }
    default: {
      throw new Error(`Invalid variant: ${String(variant satisfies never)}`);
    }
  }
};

export { NavLinkSkeleton };
