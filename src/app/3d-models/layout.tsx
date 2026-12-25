import { ListingLayout } from "@/components/listing-layout/listing-layout";

// Static shell + Link prefetch for listing/detail. Session (hearts) fills on navigate.
// Cannot use "navigation": searchParams + auth on these routes.
export const ensureStatic = "prefetch";

const ModelsLayout = ({
  children,
  categories,
  results,
}: LayoutProps<"/3d-models">) => (
  <ListingLayout sidebar={categories}>
    {children}
    {results}
  </ListingLayout>
);

export default ModelsLayout;
