import { CategoriesNav } from "@/features/categories/components/categories-nav";
import { getNavCategories } from "@/features/categories/queries/get-nav-categories";

const CategoriesDefault = async () => (
  <CategoriesNav categories={await getNavCategories()} />
);

export default CategoriesDefault;
