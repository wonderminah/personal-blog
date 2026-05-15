import { notFound } from "next/navigation";

import { CategoryLayout } from "@/layouts/category-layout";
import { categorySidebars, getCategoryBreadcrumbs, getCategoryLabel, getCategoryPaths } from "@/lib/categories";
import { getMarkdownPostsByCategory } from "@/lib/markdown";

type NonItCategoryPageProps = {
  params: Promise<{
    category: string[];
  }>;
};

export function generateStaticParams() {
  return getCategoryPaths("nonIt").map((category) => ({ category }));
}

export default async function NonItCategoryPage({ params }: NonItCategoryPageProps) {
  const { category } = await params;
  const categoryPath = `/non-it/${category.join("/")}`;
  const validCategory = getCategoryPaths("nonIt").some((path) => path.join("/") === category.join("/"));

  if (!validCategory) {
    notFound();
  }

  const posts = await getMarkdownPostsByCategory(categoryPath);

  return (
    <CategoryLayout
      breadcrumbs={getCategoryBreadcrumbs(categoryPath)}
      categoryLabel={getCategoryLabel(categoryPath)}
      posts={posts}
      sidebarSections={categorySidebars.nonIt}
    />
  );
}
