import { textStyles } from "@/styles/text-styles.css";

/**
 * Marketing section heading tier. The home page rows (`Most liked`,
 * `Browse by category`, the about teaser) are siblings, so they share one role —
 * page order carries priority, not the type scale. Placement stays with the caller.
 */
const SectionHeading = ({
  children,
  className = "",
  ...props
}: React.ComponentProps<"h2">) => (
  <h2 className={`${textStyles.sectionHeading} ${className}`} {...props}>
    {children}
  </h2>
);

export { SectionHeading };
