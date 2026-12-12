import type { Metadata } from "next";
import { Suspense } from "react";
import { isDemoAdminConfigured } from "@/server/admin/demo-admin.auth";

export const metadata: Metadata = {
  title: "Đăng nhập quản trị | Giá đỡ điện thoại",
};

async function LoginContent({
  searchParams,
}: Pick<PageProps<"/admin/dang-nhap">, "searchParams">) {
  const { loi } = await searchParams;

  if (!isDemoAdminConfigured()) {
    return (
      <p className="text-sm text-neutral-600">
        Tài khoản quản trị demo đang chờ cấu hình trên máy chạy dự án.
      </p>
    );
  }

  return (
    <form className="space-y-5" method="post" action="/api/v1/admin/auth/login">
      <label className="block space-y-2 text-sm font-medium">
        <span>Email</span>
        <input
          className="block w-full rounded-lg border border-neutral-300 px-3 py-2.5 font-normal focus:border-blue-700 focus:outline-2 focus:outline-blue-700"
          name="email"
          type="email"
          autoComplete="username"
          maxLength={254}
          required
        />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>Mật khẩu</span>
        <input
          className="block w-full rounded-lg border border-neutral-300 px-3 py-2.5 font-normal focus:border-blue-700 focus:outline-2 focus:outline-blue-700"
          name="password"
          type="password"
          autoComplete="current-password"
          maxLength={128}
          required
        />
      </label>
      {loi === "invalid" && (
        <p className="text-sm text-red-700" role="alert">
          Email hoặc mật khẩu chưa đúng.
        </p>
      )}
      <button
        className="w-full rounded-lg bg-blue-700 px-5 py-3 font-medium text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
        type="submit"
      >
        Đăng nhập
      </button>
    </form>
  );
}

export default function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/dang-nhap">) {
  return (
    <main className="mx-auto max-w-md px-6 py-14 sm:py-20">
      <section
        aria-labelledby="login-title"
        className="space-y-6 rounded-2xl border border-neutral-200 p-6 sm:p-8"
      >
        <div className="space-y-2">
          <h1 id="login-title" className="text-2xl font-semibold">
            Đăng nhập quản trị
          </h1>
          <p className="text-sm text-neutral-600">
            Dùng tài khoản Admin demo để xem sản phẩm mẫu.
          </p>
        </div>
        <Suspense fallback={<p role="status">Đang tải biểu mẫu…</p>}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
