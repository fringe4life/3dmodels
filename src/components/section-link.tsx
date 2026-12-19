import type { Route } from "next";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa6";
import { arrowRecipe } from "@/components/arrow-recipe.css";

import { sectionLink } from "./section-link.css";

interface SectionLinkProps {
  children: React.ReactNode;
  className?: string;
  href: Route;
}

const SectionLink = ({ children, className = "", href }: SectionLinkProps) => (
  <Link
    className={`group ${sectionLink} ${className}`}
    href={href}
    prefetch="navigation"
  >
    <span>{children}</span>
    <FaArrowRight
      aria-hidden="true"
      className={arrowRecipe({
        direction: "right",
        distance: "compact",
        size: "sm",
      })}
    />
  </Link>
);

export { SectionLink };
