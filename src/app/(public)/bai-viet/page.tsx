import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { BlogPostCard } from "@/features/blog/components/blog-post-card";
import { listPublishedBlogPosts } from "@/server/blog/blog-posts.repository";

export const metadata: Metadata = {
  title: "Bài viết | Giá đỡ điện thoại",
  description:
    "Cẩm nang chọn và sử dụng giá đỡ điện thoại, phụ kiện cho bàn làm việc, xe máy và ô tô.",
};

export default async function BlogIndexPage() {
  await connection();
  const posts = await listPublishedBlogPosts();

  return (
    <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
      <Link
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 transition hover:text-[#29372f]"
        href="/"
      >
        <span aria-hidden="true">←</span> Trang chủ
      </Link>
      <header className="mx-auto mt-10 max-w-3xl text-center sm:mt-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#738171]">
          Góc chia sẻ
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.035em] text-[#29372f] sm:text-5xl">
          Cẩm nang phụ kiện
        </h1>
        <p className="mt-4 text-base leading-7 text-stone-600">
          Những gợi ý thực tế giúp bạn chọn và sử dụng giá đỡ, phụ kiện phù hợp
          với từng nhu cầu.
        </p>
      </header>
      {posts.length > 0 ? (
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
          {posts.map((post) => (
            <BlogPostCard key={post.slug} post={post} />
          ))}
        </ul>
      ) : (
        <p className="mt-10 rounded-2xl border border-stone-200 bg-white p-8 text-center text-stone-600">
          Chưa có bài viết nào được đăng.
        </p>
      )}
    </main>
  );
}
