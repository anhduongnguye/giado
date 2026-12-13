import Link from "next/link";
import { connection } from "next/server";
import { BlogPostCard } from "@/features/blog/components/blog-post-card";
import { listPublishedBlogPosts } from "@/server/blog/blog-posts.repository";

export async function LatestBlogPosts() {
  await connection();
  const posts = await listPublishedBlogPosts(3);
  if (posts.length === 0) return null;

  return (
    <section
      aria-labelledby="latest-blog-posts"
      className="mx-auto max-w-7xl px-5 pb-14 sm:px-8 sm:pb-16 lg:px-12"
    >
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#738171]">
          Góc chia sẻ
        </p>
        <h2
          id="latest-blog-posts"
          className="mt-2 text-3xl font-semibold tracking-tight text-[#29372f] sm:text-4xl"
        >
          Cẩm nang phụ kiện
        </h2>
        <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
          Gợi ý chọn và sử dụng giá đỡ, phụ kiện trong công việc và cuộc sống
          hằng ngày.
        </p>
      </header>
      <ul className="mt-9 grid gap-5 md:grid-cols-3 md:gap-6">
        {posts.map((post) => (
          <BlogPostCard key={post.slug} post={post} />
        ))}
      </ul>
      <div className="mt-8 text-center">
        <Link
          className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#29372f] transition hover:border-[#29372f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29372f]"
          href="/bai-viet"
        >
          Xem tất cả bài viết <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
