import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArticleContent } from "@/features/blog/components/article-content";
import { LatestBlogPosts } from "@/features/blog/components/latest-blog-posts";
import { findPublishedBlogPost } from "@/server/blog/blog-posts.repository";

function formatPublishedDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(value));
}

export async function generateMetadata({
  params,
}: PageProps<"/bai-viet/[slug]">): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const post = await findPublishedBlogPost(slug);
  if (!post) return { title: "Không tìm thấy bài viết" };

  return {
    title: `${post.title} | Cẩm nang phụ kiện`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.created_at,
    },
  };
}

export default async function BlogPostPage({
  params,
}: PageProps<"/bai-viet/[slug]">) {
  await connection();
  const { slug } = await params;
  const post = await findPublishedBlogPost(slug);
  if (!post) notFound();

  return (
    <>
      <main className="mx-auto max-w-5xl px-5 py-9 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        <nav
          aria-label="Đường dẫn"
          className="flex flex-wrap items-center gap-2 text-sm text-stone-500"
        >
          <Link className="transition hover:text-[#29372f]" href="/">
            Trang chủ
          </Link>
          <span aria-hidden="true">/</span>
          <Link className="transition hover:text-[#29372f]" href="/bai-viet">
            Bài viết
          </Link>
        </nav>
        <article className="mx-auto mt-9 max-w-3xl sm:mt-12">
          <header>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#738171]">
              <span>{post.category}</span>
              <span
                aria-hidden="true"
                className="size-1 rounded-full bg-stone-300"
              />
              <time dateTime={post.created_at}>
                {formatPublishedDate(post.created_at)}
              </time>
            </div>
            <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.035em] text-[#29372f] sm:text-5xl">
              {post.title}
            </h1>
          </header>
          {post.thumbnail && (
            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[1.5rem] bg-[#eeeae1] sm:mt-10">
              <Image
                alt={post.title}
                className="object-cover"
                fill
                priority
                sizes="(min-width: 1024px) 768px, 92vw"
                src={post.thumbnail}
                unoptimized={post.thumbnail.startsWith("https://")}
              />
            </div>
          )}
          <ArticleContent doc={post.content} />
        </article>
        <div className="mx-auto mt-12 max-w-3xl border-t border-stone-200 pt-6">
          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#526b57] transition hover:gap-3"
            href="/bai-viet"
          >
            <span aria-hidden="true">←</span> Quay lại tất cả bài viết
          </Link>
        </div>
      </main>
      <LatestBlogPosts />
    </>
  );
}
