import type { ReactNode } from "react";
import { ViewTransition } from "react";

import { Eyebrow } from "@/components/eyebrow/eyebrow";

interface PageHeaderProps {
  /** Layout hook: grid area, measure and margin belong to the page. */
  className?: string;
  eyebrow: ReactNode;
  /** Page placement: margins and grid area. Type stays on the eyebrow. */
  eyebrowClassName?: string;
  /** Shared between `/` and `/about`, so only one name exists per route. */
  eyebrowTransitionName?: string;
  title: ReactNode;
  titleClassName?: string;
  titleId: string;
  titleTransitionName?: string;
}

/**
 * A marketing page's opening: eyebrow, h1, and the view-transition names that
 * carry them between routes. Both `/` and `/about` render this, so the pair
 * cannot drift apart again.
 */
const PageHeader = ({
  className,
  eyebrow,
  eyebrowClassName,
  eyebrowTransitionName,
  title,
  titleClassName,
  titleId,
  titleTransitionName,
}: PageHeaderProps) => {
  const heading = (
    <h1 className={titleClassName} id={titleId}>
      {title}
    </h1>
  );

  return (
    <div className={className}>
      <Eyebrow
        className={eyebrowClassName}
        transitionName={eyebrowTransitionName}
      >
        {eyebrow}
      </Eyebrow>
      {titleTransitionName === undefined ? (
        heading
      ) : (
        <ViewTransition name={titleTransitionName}>{heading}</ViewTransition>
      )}
    </div>
  );
};

export { PageHeader };
