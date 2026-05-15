import { Breadcrumb, type BreadcrumbItem } from "@/components/breadcrumb";
import { PostListByCategory } from "@/components/post-list-by-category";
import { Sidebar } from "@/components/sidebar";
import { getCategoryPostCounts } from "@/lib/category-counts";
import type { SidebarSection } from "@/lib/categories";
import type { MarkdownPostSummary } from "@/lib/markdown";

type CategoryLayoutProps = {
  breadcrumbs: BreadcrumbItem[];
  categoryLabel: string;
  posts: MarkdownPostSummary[];
  sidebarSections: SidebarSection[];
};

export async function CategoryLayout({ breadcrumbs, categoryLabel, posts, sidebarSections }: CategoryLayoutProps) {
  const counts = await getCategoryPostCounts();

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[200px_minmax(0,1fr)]">
      <Sidebar counts={counts} sections={sidebarSections} />

      <section className="min-w-0">
        <Breadcrumb items={breadcrumbs} />

        <h1 className="mb-8 text-2xl font-bold tracking-normal">{categoryLabel}</h1>

        <PostListByCategory posts={posts} />
      </section>
    </div>
  );
}
