import "server-only";

import { cache } from "react";
import type { BlogContentBlock, BlogPost } from "@/features/blog/blog.types";
import { getSupabaseClient } from "@/server/db/client";

const blogPostColumns =
  "slug, title, excerpt, cover_image, cover_image_alt, category, content, published_at";

function parseContent(value: unknown): BlogContentBlock[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((block): BlogContentBlock[] => {
    if (!block || typeof block !== "object" || Array.isArray(block)) return [];
    const section = block as Record<string, unknown>;

    if (
      section.type === "heading" &&
      typeof section.text === "string" &&
      section.text.trim()
    ) {
      return [{ type: "heading", text: section.text }];
    }

    if (
      section.type === "paragraph" &&
      typeof section.text === "string" &&
      section.text.trim()
    ) {
      return [{ type: "paragraph", text: section.text }];
    }

    if (section.type === "list" && Array.isArray(section.items)) {
      const items = section.items.filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      );
      return items.length > 0 ? [{ type: "list", items }] : [];
    }

    return [];
  });
}

function toBlogPost(row: {
  slug: string;
  title: string;
  excerpt: string;
  cover_image: string;
  cover_image_alt: string;
  category: string;
  content: unknown;
  published_at: string;
}): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImage: row.cover_image,
    coverImageAlt: row.cover_image_alt,
    category: row.category,
    content: parseContent(row.content),
    publishedAt: row.published_at,
  };
}

export async function listPublishedBlogPosts(limit?: number) {
  let query = getSupabaseClient()
    .from("posts")
    .select(blogPostColumns)
    .eq("is_published", true)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .order("slug");

  if (limit !== undefined) query = query.limit(Math.max(1, Math.floor(limit)));

  const { data, error } = await query;
  if (error)
    throw new Error("Không thể tải danh sách bài viết.", { cause: error });
  return data.map(toBlogPost);
}

export const findPublishedBlogPost = cache(async (slug: string) => {
  const { data, error } = await getSupabaseClient()
    .from("posts")
    .select(blogPostColumns)
    .eq("slug", slug)
    .eq("is_published", true)
    .lte("published_at", new Date().toISOString())
    .maybeSingle();

  if (error) throw new Error("Không thể tải bài viết.", { cause: error });
  return data ? toBlogPost(data) : null;
});
