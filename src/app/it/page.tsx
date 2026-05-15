import { CategoryLayout } from "@/layouts/category-layout";
import { categorySidebars, getCategoryBreadcrumbs, getCategoryLabel } from "@/lib/categories";
import { getMarkdownPostsByCategory } from "@/lib/markdown";

export default async function ItPage() {
  const posts = await getMarkdownPostsByCategory("/it");

  return (
    <CategoryLayout
      breadcrumbs={getCategoryBreadcrumbs("/it")}
      categoryLabel={getCategoryLabel("/it")}
      posts={posts}
      sidebarSections={categorySidebars.it}
    />
  );
}
