import { categorySidebars } from "@/lib/categories";
import { getAllMarkdownPosts } from "@/lib/markdown";

export type CategoryPostCounts = Record<string, number>;

function belongsToCategory(postCategory: string | undefined, categoryHref: string) {
  return postCategory === categoryHref || postCategory?.startsWith(`${categoryHref}/`);
}

export async function getCategoryPostCounts(): Promise<CategoryPostCounts> {
  const posts = await getAllMarkdownPosts();
  const counts: CategoryPostCounts = {};

  for (const sections of Object.values(categorySidebars)) {
    for (const section of sections) {
      counts[section.href] = posts.filter((post) => belongsToCategory(post.category, section.href)).length;

      for (const item of section.items) {
        counts[item.href] = posts.filter((post) => belongsToCategory(post.category, item.href)).length;
      }
    }
  }

  return counts;
}
