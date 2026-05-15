import { notFound } from "next/navigation";

import { CategoryLayout } from "@/layouts/category-layout";
import { categorySidebars, getCategoryBreadcrumbs, getCategoryLabel, getCategoryPaths } from "@/lib/categories";
import { getMarkdownPostsByCategory } from "@/lib/markdown";

type ItCategoryPageProps = {
  params: Promise<{
    category: string[];
  }>;
};

export function generateStaticParams() {
  return getCategoryPaths("it").map((category) => ({ category }));
}

export default async function ItCategoryPage({ params }: ItCategoryPageProps) {
  const { category } = await params;
  const categoryPath = `/it/${category.join("/")}`;
  const validCategory = getCategoryPaths("it").some((path) => path.join("/") === category.join("/"));

  if (!validCategory) {
    notFound();
  }

  const posts = await getMarkdownPostsByCategory(categoryPath);

  return (
    <CategoryLayout
      breadcrumbs={getCategoryBreadcrumbs(categoryPath)}
      categoryLabel={getCategoryLabel(categoryPath)}
      posts={posts}
      sidebarSections={categorySidebars.it}
    />
  );
}
