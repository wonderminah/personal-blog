import Link from "next/link";

import { getCategoryLabel } from "@/lib/categories";
import { formatPostDate, getAllMarkdownPosts, type MarkdownPostSummary } from "@/lib/markdown";
import { getPostPath } from "@/lib/sitemap";

function getPostCategory(post: MarkdownPostSummary) {
  if (!post.category) {
    return "기록";
  }

  return getCategoryLabel(post.category);
}

function getParentCategory(post: MarkdownPostSummary) {
  if (!post.category) {
    return undefined;
  }

  const parts = post.category.split("/").filter(Boolean);
  if (parts.length < 2) {
    return getCategoryLabel(post.category);
  }

  return getCategoryLabel(`/${parts.slice(0, -1).join("/")}`);
}

function FeaturedPosts({ posts }: { posts: MarkdownPostSummary[] }) {
  return (
    <section>
      <h2 className="mb-7 text-base font-bold tracking-normal">Featured</h2>

      <div className="grid gap-8 md:grid-cols-3">
        {posts.map((post, index) => (
          <article
            className={
              index > 0
                ? "relative md:before:absolute md:before:-left-4 md:before:top-0 md:before:h-full md:before:w-px md:before:bg-foreground/15 md:before:content-['']"
                : "relative"
            }
            key={post.slug}
          >
            <p className="mb-3 text-xs text-foreground/45">● {getParentCategory(post) ?? getPostCategory(post)}</p>
            <h3 className="text-lg font-bold tracking-normal">
              <Link className="transition-colors hover:text-foreground/70" href={getPostPath(post.slug)}>
                {post.title}
              </Link>
            </h3>
            <p className="mt-4 line-clamp-2 text-sm leading-6 text-foreground/65">{post.excerpt}</p>
            {post.date ? <time className="mt-5 block text-sm text-foreground/45">{formatPostDate(post.date)}</time> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function LatestPosts({ posts }: { posts: MarkdownPostSummary[] }) {
  return (
    <section className="pt-7">{/* <section className="border-t border-foreground/10 pt-7"> */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-base font-bold tracking-normal">Latest Posts</h2>
        <Link className="text-sm text-foreground/70 transition-colors hover:text-foreground" href="/recents">
          View all →
        </Link>
      </div>

      <div className="flex flex-col gap-7">
        {posts.map((post) => (
          <article className="grid gap-3 md:grid-cols-[120px_minmax(0,1fr)_auto] md:items-start" key={post.slug}>
            {post.date ? <time className="text-sm text-foreground/45">{formatPostDate(post.date)}</time> : <span />}
            <div>
              <h3 className="font-bold tracking-normal">
                <Link className="transition-colors hover:text-foreground/70" href={getPostPath(post.slug)}>
                  {post.title}
                </Link>
              </h3>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-foreground/65">{post.excerpt}</p>
            </div>
            <span className="w-fit rounded-full bg-foreground/[.06] px-3 py-1 text-xs text-foreground/55">
              {getPostCategory(post)}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}

function HomeAside() {
  const tags = [
    ["React", "18"],
    ["Next.js", "12"],
    ["일본생활", "10"],
    ["NISA", "9"],
    ["육아", "8"],
    ["CSS", "7"],
    ["투자", "6"],
    ["TypeScript", "5"],
    ["JavaScript", "4"],
    ["프리랜서", "3"],
  ];

  return (
    <aside className="space-y-7">
      <section className="border-b border-foreground/10 pb-7">
        <h2 className="font-bold tracking-normal">About</h2>
        <p className="mt-4 text-sm leading-7 text-foreground/75">
          도쿄에서 개발자로 살아가며, 일과 생활 사이에서 배운 것들을 정리합니다. 재테크와 육아, 다문화 가족으로서의 일상도 함께 기록합니다.
        </p>
        <p className="mt-4 text-sm text-foreground/50">⌖ Tokyo, Japan</p>
      </section>

      <section className="border-b border-foreground/10 pb-7">
        <h2 className="font-bold tracking-normal">Statistics</h2>
        <p className="mt-5 text-sm text-foreground/65">◉ Total visitors</p>
        <p className="mt-1 text-3xl font-semibold tracking-normal">12,482</p>
        <p className="mt-1 text-sm text-foreground/45">Since 2026.05</p>
      </section>

      <section className="border-b border-foreground/10 pb-7">
        <h2 className="font-bold tracking-normal">Popular Tags</h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {tags.map(([tag, count]) => (
            <span className="rounded-full bg-foreground/[.06] px-3 py-1 text-xs text-foreground/65" key={tag}>
              {tag} <span className="ml-1 text-foreground/40">{count}</span>
            </span>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-bold tracking-normal">Series</h2>
        <div className="mt-4 space-y-5 text-sm">
          <div>
            <Link className="font-medium transition-colors hover:text-foreground/70" href="/it/frontend/css">
              CSS Deep Dive 〉
            </Link>
            <p className="mt-1 text-foreground/50">display · flex · grid · position</p>
          </div>
          <div>
            <Link className="font-medium transition-colors hover:text-foreground/70" href="/non-it/finance/tax-saving-strategy">
              일본 재테크 〉
            </Link>
            <p className="mt-1 text-foreground/50">NISA · iDeCo · 주택론</p>
          </div>
          <div>
            <Link
              className="font-medium transition-colors hover:text-foreground/70"
              href="/non-it/pregnancy-childbirth-parenting/parenting"
            >
              육아 기록 〉
            </Link>
            <p className="mt-1 text-foreground/50">임신 · 출산 · 육아</p>
          </div>
        </div>
      </section>
    </aside>
  );
}

export default async function Home() {
  const posts = (await getAllMarkdownPosts()).filter((post) => post.category);
  const featuredPosts = posts.slice(0, 3);
  const latestPosts = posts.slice(0, 10);

  return (
    <div className="mx-auto w-full max-w-7xl gap-10 px-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:gap-12">
      {/* <div className="min-w-0 space-y-10"> */}
      {/* <FeaturedPosts posts={featuredPosts} /> */}
      <LatestPosts posts={latestPosts} />
      {/* </div> */}

      {/* <div className="relative lg:before:absolute lg:before:-left-5 lg:before:top-0 lg:before:h-full lg:before:w-px lg:before:bg-foreground/10 lg:before:content-[''] xl:before:-left-6">
        <HomeAside />
      </div> */}
    </div>
  );
}
