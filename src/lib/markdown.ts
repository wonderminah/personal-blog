import fs from "node:fs/promises";
import path from "node:path";

export type TocEntry = {
  id: string;
  level: number;
  text: string;
};

type MarkdownPost = {
  html: string;
  metadata: MarkdownMetadata;
  toc: TocEntry[];
};

export type MarkdownMetadata = {
  category?: string;
  date?: string;
  description?: string;
  tags?: string[];
  title?: string;
};

export type MarkdownPostSummary = {
  category?: string;
  date?: string;
  excerpt: string;
  slug: string;
  tags: string[];
  title: string;
};

const postsDir = "/Users/minah.kim/Desktop/블로그글";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9가-힣\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function applyInlineMarkdown(value: string) {
  const escaped = escapeHtml(value);

  return escaped
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>')
    .replace(/\[([^\]]+)\]\((#[^)\s]+)\)/g, '<a href="$2">$1</a>');
}

function flushParagraph(paragraph: string[], html: string[]) {
  if (paragraph.length === 0) {
    return;
  }

  html.push(`<p>${applyInlineMarkdown(paragraph.join(" "))}</p>`);
  paragraph.length = 0;
}

function parseFrontmatter(markdown: string) {
  if (!markdown.startsWith("---\n")) {
    return { body: markdown, metadata: {} };
  }

  const endIndex = markdown.indexOf("\n---", 4);
  if (endIndex === -1) {
    return { body: markdown, metadata: {} };
  }

  const frontmatter = markdown.slice(4, endIndex).trim();
  const body = markdown.slice(endIndex + 4).replace(/^\n/, "");
  const metadata: MarkdownMetadata = {};

  for (const line of frontmatter.split("\n")) {
    const match = line.match(/^([a-zA-Z]+):\s*(.+)$/);
    if (!match) {
      continue;
    }

    const key = match[1] as keyof MarkdownMetadata;
    const value = match[2].trim().replace(/^["']|["']$/g, "");

    if (key === "tags") {
      metadata.tags = value
        .replace(/^\[|\]$/g, "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
      continue;
    }

    if (key === "category" || key === "date" || key === "description" || key === "title") {
      metadata[key] = value;
    }
  }

  return { body, metadata };
}

function stripMarkdown(value: string) {
  return value
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^-\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getTitle(markdown: string, metadata: MarkdownMetadata, slug: string) {
  if (metadata.title) {
    return metadata.title;
  }

  return markdown.match(/^#\s+(.+)$/m)?.[1].trim() ?? slug;
}

function getExcerpt(markdown: string, metadata: MarkdownMetadata) {
  if (metadata.description) {
    return metadata.description;
  }

  const paragraph = markdown
    .split("\n\n")
    .find((block) => block.trim() && !block.startsWith("#") && !block.startsWith("```"));

  return stripMarkdown(paragraph ?? markdown).slice(0, 180);
}

function normalizeCategory(category?: string) {
  if (!category) {
    return undefined;
  }

  return category.startsWith("/") ? category : `/${category}`;
}

export function renderMarkdown(markdown: string): MarkdownPost {
  const { body, metadata } = parseFrontmatter(markdown);
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  const toc: TocEntry[] = [];
  const paragraph: string[] = [];
  const usedIds = new Map<string, number>();
  let listItems: string[] = [];
  let codeLines: string[] = [];
  let inCodeBlock = false;
  let codeLanguage = "";

  function flushList() {
    if (listItems.length === 0) {
      return;
    }

    html.push(`<ul>${listItems.map((item) => `<li>${applyInlineMarkdown(item)}</li>`).join("")}</ul>`);
    listItems = [];
  }

  function makeUniqueId(text: string) {
    const base = slugify(text) || "section";
    const count = usedIds.get(base) ?? 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  }

  for (const line of lines) {
    const codeFence = line.match(/^```(\w+)?\s*$/);

    if (codeFence) {
      if (inCodeBlock) {
        html.push(
          `<pre><code${codeLanguage ? ` class="language-${escapeHtml(codeLanguage)}"` : ""}>${escapeHtml(
            codeLines.join("\n"),
          )}</code></pre>`,
        );
        codeLines = [];
        codeLanguage = "";
        inCodeBlock = false;
      } else {
        flushParagraph(paragraph, html);
        flushList();
        codeLanguage = codeFence[1] ?? "";
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph(paragraph, html);
      flushList();

      const level = heading[1].length + 1;
      const text = heading[2].trim();
      const id = makeUniqueId(text);
      toc.push({ id, level, text });
      html.push(`<h${level} id="${id}">${applyInlineMarkdown(text)}</h${level}>`);
      continue;
    }

    const listItem = line.match(/^-\s+(.+)$/);
    if (listItem) {
      flushParagraph(paragraph, html);
      listItems.push(listItem[1]);
      continue;
    }

    if (line.trim() === "") {
      flushParagraph(paragraph, html);
      flushList();
      continue;
    }

    flushList();
    paragraph.push(line.trim());
  }

  if (inCodeBlock) {
    html.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
  }

  flushParagraph(paragraph, html);
  flushList();

  return { html: html.join("\n"), metadata: { ...metadata, category: normalizeCategory(metadata.category) }, toc };
}

export async function getMarkdownPost(slug: string) {
  const posts = await getMarkdownFiles();
  const decodedSlug = decodeURIComponent(slug);
  const normalizedSlug = decodedSlug.normalize("NFC");
  const post = posts.find((item) => item.slug.normalize("NFC") === normalizedSlug);

  if (!post) {
    throw new Error(`Markdown post not found: ${slug}`);
  }

  const filePath = path.join(postsDir, post.filename);
  const markdown = await fs.readFile(filePath, "utf8");

  return renderMarkdown(markdown);
}

async function getMarkdownFiles() {
  const filenames = await fs.readdir(postsDir);
  const markdownFiles = filenames.filter((filename) => filename.endsWith(".md"));

  return Promise.all(
    markdownFiles.map(async (filename) => {
      const fileSlug = filename.replace(/\.md$/, "");

      return {
        filename,
        slug: fileSlug,
      };
    }),
  );
}

export async function getAllMarkdownPosts(): Promise<MarkdownPostSummary[]> {
  const markdownFiles = await getMarkdownFiles();

  const posts = await Promise.all(
    markdownFiles.map(async ({ filename, slug }) => {
      const markdown = await fs.readFile(path.join(postsDir, filename), "utf8");
      const { body, metadata } = parseFrontmatter(markdown);

      return {
        category: normalizeCategory(metadata.category),
        date: metadata.date,
        excerpt: getExcerpt(body, metadata),
        slug,
        tags: metadata.tags ?? [],
        title: getTitle(body, metadata, slug),
      };
    }),
  );

  return posts.sort((a, b) => {
    const dateCompare = (b.date ?? "").localeCompare(a.date ?? "");
    return dateCompare || a.title.localeCompare(b.title);
  });
}

export async function getMarkdownPostsByCategory(category: string) {
  const normalizedCategory = normalizeCategory(category);
  const posts = await getAllMarkdownPosts();

  return posts.filter(
    (post) => post.category === normalizedCategory || post.category?.startsWith(`${normalizedCategory}/`),
  );
}
