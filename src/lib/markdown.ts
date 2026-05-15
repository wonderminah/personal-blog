import fs from "node:fs/promises";
import path from "node:path";
import MarkdownIt from "markdown-it";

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

const postsDir = path.join(process.cwd(), "public", "posts");

export function getPostPath(slug: string) {
  return `/posts/${getPostUrlSlug(slug)}`;
}

export function getPostUrlSlug(slug: string) {
  return encodeURIComponent(encodeURIComponent(slug));
}

export function getPostDateTimeValue(date?: string) {
  if (!date) {
    return 0;
  }

  const normalizedDate = date.trim().replace(" ", "T");
  const time = new Date(normalizedDate).getTime();

  return Number.isNaN(time) ? 0 : time;
}

export function formatPostDate(date?: string) {
  if (!date) {
    return "";
  }

  return date.trim().split(" ")[0];
}

function decodePostSlug(slug: string) {
  let decoded = slug;

  for (let index = 0; index < 3; index += 1) {
    const nextDecoded = decodeURIComponent(decoded.replace(/%(?![0-9A-Fa-f]{2})/g, "%25"));

    if (nextDecoded === decoded) {
      return nextDecoded;
    }

    decoded = nextDecoded;
  }

  return decoded;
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

function normalizeImageSrc(src: string) {
  return src.replace(/^(?:\.\.\/)?imgs\//, "/imgs/");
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
  const toc: TocEntry[] = [];
  const usedIds = new Map<string, number>();
  const md = new MarkdownIt({
    breaks: true,
    html: false,
    linkify: true,
    typographer: true,
  });
  md.enable("table");

  function makeUniqueId(text: string) {
    const base = slugify(text) || "section";
    const count = usedIds.get(base) ?? 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  }

  const defaultHeadingOpen = md.renderer.rules.heading_open;
  md.renderer.rules.heading_open = (tokens, index, options, env, self) => {
    const token = tokens[index];
    const inlineToken = tokens[index + 1];
    const markdownLevel = Number(token.tag.slice(1));
    const level = Math.min(markdownLevel + 1, 6);
    const text = inlineToken?.type === "inline" ? inlineToken.content : "";
    const id = makeUniqueId(text);

    token.tag = `h${level}`;
    token.attrSet("id", id);
    toc.push({ id, level, text });

    return defaultHeadingOpen?.(tokens, index, options, env, self) ?? self.renderToken(tokens, index, options);
  };

  const defaultHeadingClose = md.renderer.rules.heading_close;
  md.renderer.rules.heading_close = (tokens, index, options, env, self) => {
    const token = tokens[index];
    const markdownLevel = Number(token.tag.slice(1));
    token.tag = `h${Math.min(markdownLevel + 1, 6)}`;

    return defaultHeadingClose?.(tokens, index, options, env, self) ?? self.renderToken(tokens, index, options);
  };

  const defaultImage = md.renderer.rules.image;
  md.renderer.rules.image = (tokens, index, options, env, self) => {
    const token = tokens[index];
    const src = token.attrGet("src");

    if (src) {
      token.attrSet("src", normalizeImageSrc(src));
    }

    token.attrSet("loading", "lazy");

    return defaultImage?.(tokens, index, options, env, self) ?? self.renderToken(tokens, index, options);
  };

  const defaultLinkOpen = md.renderer.rules.link_open;
  md.renderer.rules.link_open = (tokens, index, options, env, self) => {
    const token = tokens[index];
    const href = token.attrGet("href");

    if (href?.startsWith("http://") || href?.startsWith("https://")) {
      token.attrSet("target", "_blank");
      token.attrSet("rel", "noreferrer");
    }

    return defaultLinkOpen?.(tokens, index, options, env, self) ?? self.renderToken(tokens, index, options);
  };

  return { html: md.render(body), metadata: { ...metadata, category: normalizeCategory(metadata.category) }, toc };
}

export async function getMarkdownPost(slug: string) {
  const posts = await getMarkdownFiles();
  const decodedSlug = decodePostSlug(slug);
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
    const dateCompare = getPostDateTimeValue(b.date) - getPostDateTimeValue(a.date);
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
