import { categorySidebars } from "./categories";
import { formatPostDate, getAllMarkdownPosts } from "./markdown";

type SitemapEntry = {
  lastmod?: string;
  path: string;
  priority?: number;
};

const staticPaths: SitemapEntry[] = [
  { path: "/", priority: 1 },
  { path: "/it", priority: 0.8 },
  { path: "/non-it", priority: 0.8 },
  { path: "/recents", priority: 0.7 },
  { path: "/tags", priority: 0.7 },
];

export function getPostPath(slug: string) {
  return `/posts/${getPostUrlSlug(slug)}`;
}

export function getPostUrlSlug(slug: string) {
  return encodeURIComponent(encodeURIComponent(slug));
}

function getCategoryPaths() {
  return Object.values(categorySidebars).flatMap((sections) =>
    sections.flatMap((section) => [{ path: section.href, priority: 0.7 }, ...section.items.map((item) => ({ path: item.href, priority: 0.6 }))]),
  );
}

function getSiteUrl() {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function getSitemapEntries(): Promise<SitemapEntry[]> {
  const posts = await getAllMarkdownPosts();
  const postPaths = posts.map((post) => ({
    lastmod: formatPostDate(post.date),
    path: getPostPath(post.slug),
    priority: 0.9,
  }));

  return [...staticPaths, ...getCategoryPaths(), ...postPaths];
}

export async function generateSitemapXml() {
  const siteUrl = getSiteUrl();
  const entries = await getSitemapEntries();
  const urls = entries
    .map((entry) => {
      const loc = `${siteUrl}${entry.path}`;
      const lastmod = entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : "";
      const priority = entry.priority ? `\n    <priority>${entry.priority.toFixed(1)}</priority>` : "";

      return `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod}${priority}\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
