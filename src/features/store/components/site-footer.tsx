import Link from "next/link";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="mt-16">
      <footer className="bg-[#202b23] text-stone-100">
        <div className="mx-auto max-w-7xl px-5 pb-5 pt-12 sm:px-8 sm:pt-14 lg:px-12">
          <div className="grid gap-10 border-b border-white/10 pb-10 sm:grid-cols-2 md:grid-cols-[1.2fr_0.7fr_1fr] md:gap-12">
            <div className="max-w-sm">
              <Link className="inline-flex items-center gap-3" href="/">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-[#e4e8dc] text-sm font-semibold text-[#29372f]">
                  GĐ
                </span>
                <span>
                  <span className="block font-semibold tracking-tight text-white">
                    Giá đỡ điện thoại
                  </span>
                  <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.18em] text-stone-400">
                    Phụ kiện mỗi ngày
                  </span>
                </span>
              </Link>
              <p className="mt-5 text-sm leading-6 text-stone-400">
                Gọn gàng hơn cho góc làm việc, học tập và giải trí của bạn.
              </p>
            </div>

            <nav aria-label="Liên kết cuối trang">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-300">
                Khám phá
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-stone-400">
                <li>
                  <Link className="transition hover:text-white" href="/">
                    Trang chủ
                  </Link>
                </li>
                <li>
                  <Link
                    className="transition hover:text-white"
                    href="/san-pham"
                  >
                    Tất cả sản phẩm
                  </Link>
                </li>
              </ul>
            </nav>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-300">
                Liên hệ cửa hàng
              </h2>
              <address className="mt-5 not-italic">
                <dl className="space-y-4">
                  <div>
                    <dt className="text-xs text-stone-500">Điện thoại</dt>
                    <dd className="mt-1 text-sm text-stone-200">
                      09xx xxx xxx
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-stone-500">Email</dt>
                    <dd className="mt-1 text-sm">
                      <a
                        className="text-stone-200 transition hover:text-white"
                        href="mailto:xxx@gmail.com"
                      >
                        xxx@gmail.com
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-stone-500">Địa chỉ</dt>
                    <dd className="mt-1 text-sm text-stone-200">
                      Địa chỉ cửa hàng sẽ cập nhật
                    </dd>
                  </div>
                </dl>
              </address>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-5 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© {currentYear} Giá đỡ điện thoại. Bảo lưu mọi quyền.</p>
            <p>Thông tin liên hệ hiện là nội dung mẫu.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
