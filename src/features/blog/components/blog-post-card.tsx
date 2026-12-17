import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/features/blog/blog.types";

function formatPublishedDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(value));
}

export function BlogPostCard({ post }: { post: BlogPost }) {
  return (
    <li className="h-full">
      <Link
        className="group flex h-full flex-col overflow-hidden rounded-sm border border-stone-200 bg-white transition hover:-translate-y-1 hover:border-stone-300 hover:shadow-[0_18px_42px_-24px_rgba(34,45,36,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#191919]"
        href={`/bai-viet/${post.slug}`}
      >
        {post.thumbnail && (
          <div className="relative aspect-[16/10] overflow-hidden bg-[#eeeae1]">
            <Image
              alt={post.title}
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
              fill
              sizes="(min-width: 1280px) 390px, (min-width: 768px) 30vw, 90vw"
              src={post.thumbnail}
              unoptimized={post.thumbnail.startsWith("https://")}
            />
          </div>
        )}
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium uppercase tracking-[0.08em] text-stone-500">
            <time dateTime={post.created_at}>
              {formatPublishedDate(post.created_at)}
            </time>
            <span
              aria-hidden="true"
              className="size-1 rounded-sm bg-[#9ba596]"
            />
            <span>{post.category}</span>
          </div>
          <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-[#191919] transition group-hover:text-[#b64200] sm:text-xl">
            {post.title}
          </h3>
          <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-stone-600">
            {post.excerpt}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#b64200] transition group-hover:gap-3">
            Đọc bài viết <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
    </li>
  );
}
