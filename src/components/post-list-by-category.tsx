import Link from "next/link";

import { formatPostDate, type MarkdownPostSummary } from "@/lib/markdown";
import { getPostPath } from "@/lib/sitemap";

type PostListByCategoryProps = {
  posts: MarkdownPostSummary[];
};

export function PostListByCategory({ posts }: PostListByCategoryProps) {
  if (posts.length === 0) {
    return <p className="text-foreground/60">아직 이 카테고리에 등록된 글이 없습니다.</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      {posts.map((post) => (
        <article key={post.slug}>
          {post.date ? <time className="text-sm text-foreground/45">{formatPostDate(post.date)}</time> : null}
          <h2 className="text-xl font-semibold tracking-normal">
            <Link className="transition-colors hover:text-foreground/70" href={getPostPath(post.slug)}>
              {post.title}
            </Link>
          </h2>
          <p className="mt-3 leading-7 text-foreground/70">{post.excerpt}</p>
        </article>
      ))}
    </div>
  );
}
