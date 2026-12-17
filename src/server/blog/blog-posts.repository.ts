import "server-only";

import type { JSONContent } from "@tiptap/core";
import { cache } from "react";
import {
  type BlogPost,
  excerptOf,
  type PostRow,
} from "@/features/blog/blog.types";
import { getSupabaseClient } from "@/server/db/client";

const blogPostColumns = "slug,title,category,content,thumbnail,created_at";

function toBlogPost(
  row: Pick<
    PostRow,
    "slug" | "title" | "category" | "content" | "thumbnail" | "created_at"
  >,
): BlogPost {
  const content = row.content as JSONContent;
  return { ...row, content, excerpt: excerptOf(content) };
}

export async function listPublishedBlogPosts(limit?: number) {
  let query = getSupabaseClient()
    .from("posts")
    .select(blogPostColumns)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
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
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw new Error("Không thể tải bài viết.", { cause: error });
  return data ? toBlogPost(data) : null;
});
