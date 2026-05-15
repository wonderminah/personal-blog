import { Breadcrumb } from "@/components/breadcrumb";
import { Sidebar } from "@/components/sidebar";
import { Toc } from "@/components/toc";
import { getCategoryBreadcrumbs, getSidebarSectionsForCategory } from "@/lib/categories";
import { getAllMarkdownPosts, getMarkdownPost } from "@/lib/markdown";

type PostPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const posts = await getAllMarkdownPosts();

  return posts.map((post) => ({ slug: post.slug }));
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getMarkdownPost(slug);
  const title = post.metadata.title ?? slug;
  const breadcrumbs = [...getCategoryBreadcrumbs(post.metadata.category), { label: title }];
  const sidebarSections = getSidebarSectionsForCategory(post.metadata.category);
  const hasToc = post.toc.length > 0;

  return (
    <div
      className={
        hasToc
          ? "mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)_200px]"
          : "mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[200px_minmax(0,1fr)]"
      }
    >
      <Sidebar sections={sidebarSections} />

      <section className="min-w-0">
        <Breadcrumb items={breadcrumbs} />
        {hasToc ? <Toc toc={post.toc} variant="mobile" /> : null}

        <article className="prose-lite mx-auto">
          <header className="mb-10 border-b border-foreground/10 pb-6">
            <h1 className="post-title">{title}</h1>
            {post.metadata.date ? (
              <time className="mt-3 block text-right text-sm text-foreground/45">{post.metadata.date}</time>
            ) : null}
          </header>
          <div dangerouslySetInnerHTML={{ __html: post.html }} />
        </article>
      </section>

      {hasToc ? <Toc toc={post.toc} variant="desktop" /> : null}
    </div>
  );
}
