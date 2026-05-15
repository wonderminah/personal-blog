import { CategoryLayout } from "@/layouts/category-layout";
import { categorySidebars, getCategoryBreadcrumbs, getCategoryLabel } from "@/lib/categories";
import { getMarkdownPostsByCategory } from "@/lib/markdown";

export default async function NonItPage() {
  const posts = await getMarkdownPostsByCategory("/non-it");

  return (
    <CategoryLayout
      breadcrumbs={getCategoryBreadcrumbs("/non-it")}
      categoryLabel={getCategoryLabel("/non-it")}
      posts={posts}
      sidebarSections={categorySidebars.nonIt}
    />
  );
}
