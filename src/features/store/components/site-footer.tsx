import { getStoreContacts } from "@/server/store/store.service";
import { storeSocialLinks } from "./social-links";
import { HomeLink } from "./storefront-scroll";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { phoneHref } from "@/features/store/contact-profile";
import { listPublishedBlogPosts } from "@/server/blog/blog-posts.repository";
import { CategoryLinks } from "./category-links";
import { ConsultationForm } from "./consultation-form";
import { MakiLogo } from "./maki-logo";

async function FooterPosts() {
  await connection();
  const posts = await listPublishedBlogPosts(2).catch(() => []);
  if (!posts.length) return <Link href="/bai-viet">Cẩm nang phụ kiện →</Link>;
  return (
    <ul className="space-y-5">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            href={`/bai-viet/${post.slug}`}
            className="flex items-center gap-3.5"
          >
            {post.thumbnail && (
              <Image
                src={post.thumbnail}
                unoptimized={post.thumbnail.startsWith("https://")}
                alt=""
                width={76}
                height={76}
                className="size-16 shrink-0 rounded-xl bg-white object-cover ring-1 ring-white/20 xl:size-[70px]"
              />
            )}
            <span className="flex min-w-0 flex-col gap-1.5">
              <strong className="line-clamp-2 text-sm leading-5 font-semibold xl:text-[15px] xl:leading-[22px]">
                {post.title}
              </strong>
              <time className="text-xs leading-4" dateTime={post.created_at}>
                {new Date(post.created_at).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  timeZone: "Asia/Ho_Chi_Minh",
                })}
              </time>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const icons = {
  phone:
    "M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  bag: "M4 7h16l1 14H3zM9 10V6a3 3 0 0 1 6 0v4",
  help: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9a3 3 0 1 1 5 2.2c-1 .8-2 1-2 2.8M12 17h.01",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <span aria-hidden="true" className="shrink-0 text-[#ffd894]">
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <title>{name}</title>
        <path d={icons[name]} />
      </svg>
    </span>
  );
}

export async function SiteFooter() {
  const contacts = await getStoreContacts().catch(() => null);
  const socials = storeSocialLinks(contacts);
  const { phone, email, address } = contacts ?? {};
  return (
    <footer className="mt-16 bg-[#970000] font-['Be_Vietnam_Pro',sans-serif] text-white [&_a]:no-underline [&_a]:transition-colors [&_a:hover]:text-amber-200">
      <div className="relative isolate overflow-hidden bg-gradient-to-b from-[#ed1804] via-[#c90003] to-[#b80002]">
        {/* Anchor the blossom canopy and river separately so taller menus keep the full panorama. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 aspect-[1942/809] bg-[url('/images/maki-hue-sakura.webp')] bg-cover [mask-image:linear-gradient(black_38%,transparent_63%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 aspect-[1942/809] bg-[url('/images/maki-hue-sakura.webp')] bg-cover [mask-image:linear-gradient(transparent_54%,black_66%)]"
        />
        <div className="mx-auto w-[88%] max-w-[1180px] pb-[calc(13.5vw+24px)] sm:w-[84%] lg:w-[79%] xl:w-[74%]">
          <section
            id="tu-van"
            className="grid scroll-mt-24 items-center justify-items-center gap-6 border-b border-white/25 py-10 lg:grid-cols-[auto_1fr_39%] lg:justify-items-stretch lg:gap-6 lg:px-[4.5vw] lg:py-14 xl:gap-10 xl:px-[2vw]"
          >
            <Link
              href="/"
              aria-label="Maki – Trang chủ"
              className="inline-flex items-center lg:border-r lg:border-white/30 lg:pr-8 xl:pr-10"
            >
              <MakiLogo />
            </Link>
            <div className="text-center [text-shadow:0_1px_3px_#88150080] lg:text-left">
              <h2 className="text-[24px] leading-tight font-bold tracking-tight lg:text-[clamp(20px,1.95vw,28px)]">
                Tư vấn chọn giá đỡ
              </h2>
              <p className="mt-2 text-balance text-sm leading-6 text-white xl:text-[15px]">
                Để lại số điện thoại, Maki sẽ gọi lại miễn phí.
              </p>
            </div>
            <ConsultationForm />
          </section>
          <div className="grid [text-shadow:0_1px_3px_#85000080] gap-x-8 gap-y-9 pt-10 text-sm leading-6 text-white [overflow-wrap:anywhere] sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.8fr_1.35fr] lg:pt-12 xl:gap-x-12 xl:text-[15px] [&_h2]:mb-5 [&_h2]:text-[15px] [&_h2]:font-bold [&_h2]:tracking-[0.07em] [&_h2]:text-white [&_h2]:uppercase xl:[&_h2]:text-base [&_h2]:after:mt-2.5 [&_h2]:after:block [&_h2]:after:h-0.5 [&_h2]:after:w-8 [&_h2]:after:rounded-full [&_h2]:after:bg-white/70">
            <section>
              <h2>Về Maki</h2>
              <p>
                Giá đỡ điện thoại và máy tính bảng cho bàn làm việc, xe máy và ô
                tô.
              </p>
              <HomeLink
                className="mt-4 inline-block font-semibold"
                section="featured-products"
              >
                Sản phẩm nổi bật →
              </HomeLink>
              {socials.length > 0 && (
                <nav
                  aria-label="Mạng xã hội"
                  className="-ml-1.5 mt-2 flex items-center gap-1"
                >
                  {socials.map(({ label, href, Icon: SocialIcon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      title={label}
                      aria-label={label}
                      className="grid size-8 min-w-6 place-items-center rounded focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <SocialIcon size={18} aria-hidden="true" />
                    </a>
                  ))}
                </nav>
              )}
            </section>
            <nav aria-label="Sản phẩm Maki">
              <h2>Sản phẩm</h2>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/san-pham">Tất cả sản phẩm</Link>
                </li>
                <Suspense
                  fallback={
                    <li>
                      <HomeLink section="product-categories">
                        Danh mục sản phẩm
                      </HomeLink>
                    </li>
                  }
                >
                  <CategoryLinks limit={4} />
                </Suspense>
              </ul>
            </nav>
            <section>
              <h2>Hỗ trợ</h2>
              <ul className="space-y-2 leading-5 [&_li]:flex [&_li]:items-start [&_li]:gap-2">
                {phone && (
                  <li>
                    <Icon name="phone" />
                    <a href={phoneHref(phone)}>{phone}</a>
                  </li>
                )}
                {email && (
                  <li>
                    <Icon name="mail" />
                    <a href={`mailto:${email}`}>{email}</a>
                  </li>
                )}
                {address && (
                  <li>
                    <Icon name="pin" />
                    {address}
                  </li>
                )}
                <li>
                  <Icon name="bag" />
                  Giỏ hàng
                </li>
                <li>
                  <Icon name="help" />
                  Cách đặt hàng
                </li>
              </ul>
            </section>
            <section>
              <h2>
                <Link href="/bai-viet">Bài viết mới</Link>
              </h2>
              <Suspense
                fallback={<Link href="/bai-viet">Cẩm nang phụ kiện →</Link>}
              >
                <FooterPosts />
              </Suspense>
            </section>
          </div>
        </div>
      </div>
      <p className="border-t border-white/10 bg-[#49050b] px-4 py-5 text-center text-[13px] text-white">
        Copyright 2026 by MAKI. All Rights Reserved.
      </p>
    </footer>
  );
}
