import { PostListByCategory } from "@/components/post-list-by-category";
import { getAllMarkdownPosts, type MarkdownPostSummary } from "@/lib/markdown";

type TagGroup = {
  posts: MarkdownPostSummary[];
  tag: string;
};

function getTagId(tag: string) {
  return `tag-${tag.toLowerCase().replace(/[^a-z0-9가-힣]+/g, "-")}`;
}

function getTagGroups(posts: MarkdownPostSummary[]): TagGroup[] {
  const tagMap = new Map<string, MarkdownPostSummary[]>();

  for (const post of posts) {
    for (const tag of post.tags) {
      tagMap.set(tag, [...(tagMap.get(tag) ?? []), post]);
    }
  }

  return [...tagMap.entries()]
    .sort(([tagA], [tagB]) => tagA.localeCompare(tagB, "en", { sensitivity: "base" }))
    .map(([tag, tagPosts]) => ({ posts: tagPosts, tag }));
}

function TagsSidebar({ tags }: { tags: string[] }) {
  return (
    <aside className="hidden lg:block">
      <nav className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col gap-1 overflow-y-auto pr-2 text-sm leading-tight text-foreground/65">
        {tags.map((tag) => (
          <a className="transition-colors hover:text-foreground" href={`#${getTagId(tag)}`} key={tag}>
            {tag}
          </a>
        ))}
      </nav>
    </aside>
  );
}

export default async function TagsPage() {
  const posts = (await getAllMarkdownPosts()).filter((post) => post.tags.length > 0);
  const tagGroups = getTagGroups(posts);
  const tags = tagGroups.map(({ tag }) => tag);

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[200px_minmax(0,1fr)]">
      <TagsSidebar tags={tags} />

      <section className="min-w-0">
        <h1 className="mb-8 text-2xl font-bold tracking-normal">Tags</h1>

        <div className="space-y-14">
          {tagGroups.map(({ posts: tagPosts, tag }) => (
            <section className="scroll-mt-24" id={getTagId(tag)} key={tag}>
              <h2 className="mb-6 border-b border-foreground/10 pb-3 text-2xl font-bold tracking-normal">{tag}</h2>
              <PostListByCategory posts={tagPosts} />
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
