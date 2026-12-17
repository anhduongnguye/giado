import "@fontsource/be-vietnam-pro/300.css";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getRememberedAdminLogin,
  isAdminConfigured,
} from "@/server/admin/admin.auth";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Đăng nhập quản trị | MAKI",
};

async function LoginContent({
  searchParams,
}: Pick<PageProps<"/admin/dang-nhap">, "searchParams">) {
  const [{ loi, thongBao }, rememberedLogin] = await Promise.all([
    searchParams,
    getRememberedAdminLogin(),
  ]);
  const notice = Array.isArray(thongBao) ? thongBao[0] : thongBao;
  const configured = isAdminConfigured();
  const loginError = loi === "invalid";
  const serviceError = loi === "unavailable";

  return (
    <form
      className={styles.form}
      method="post"
      action="/api/v1/admin/auth/login"
    >
      <label className={styles.field}>
        <input
          className={styles.input}
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          aria-label="Tài khoản"
          placeholder="Tài khoản"
          defaultValue={rememberedLogin}
          maxLength={254}
          aria-describedby={
            loginError || serviceError ? "login-error" : undefined
          }
          disabled={!configured}
          required
        />
      </label>
      <label className={styles.field}>
        <input
          className={styles.input}
          name="password"
          type="password"
          autoComplete="current-password"
          aria-label="Mật khẩu"
          placeholder="Mật khẩu"
          maxLength={128}
          aria-describedby={
            loginError || serviceError ? "login-error" : undefined
          }
          disabled={!configured}
          required
        />
      </label>
      <div className={styles.extra}>
        <label className={styles.remember}>
          <input
            type="checkbox"
            name="rememberLogin"
            defaultChecked={Boolean(rememberedLogin)}
            disabled={!configured}
          />
          <span>Ghi nhớ tài khoản</span>
        </label>
      </div>
      {notice === "mat-khau-da-doi" && (
        <p className={styles.notice} role="status">
          Mật khẩu đã được đổi. Hãy đăng nhập lại bằng mật khẩu mới.
        </p>
      )}
      {loginError && configured && (
        <p id="login-error" className={styles.notice} role="alert">
          Tên đăng nhập hoặc mật khẩu chưa đúng.
        </p>
      )}
      {serviceError && configured && (
        <p id="login-error" className={styles.notice} role="alert">
          Chưa thể kiểm tra tài khoản. Vui lòng thử lại.
        </p>
      )}
      {!configured && (
        <p className={styles.notice} role="status">
          Tài khoản quản trị đang chờ cấu hình.
        </p>
      )}
      <button className={styles.submit} type="submit" disabled={!configured}>
        Đăng nhập
      </button>
    </form>
  );
}

export default function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/dang-nhap">) {
  return (
    <main className={styles.screen}>
      <section aria-labelledby="login-title" className={styles.panel}>
        <header className={styles.heading}>
          <svg
            className={styles.brand}
            viewBox="0 0 302 80"
            fill="currentColor"
            role="img"
            aria-label="MAKI – Cộng tác cùng phát triển"
          >
            <title>MAKI</title>
            <path
              fillRule="evenodd"
              d="M0 0H72L0 72ZM12 12V43.5L43.5 12ZM8 80 80 8V56H68V37L37 68H80V80Z"
            />
            <path d="M96 54V1H110L126 35 142 1H156V54H145V19L131 49H121L107 19V54Z" />
            <path
              fillRule="evenodd"
              d="M162 54 181 1H196L215 54H203L199.5 43.5H177.5L174 54ZM181 34H196L188.5 11Z"
            />
            <path d="M223 1H234V24L256 1H271L246 27 272 54H257L234 31V54H223ZM290 1H301V54H290Z" />
            <text
              x="96"
              y="75.5"
              fontSize="17"
              fontWeight="500"
              textLength="206"
              lengthAdjust="spacingAndGlyphs"
            >
              Cộng tác cùng phát triển
            </text>
          </svg>
          <h1 id="login-title">Đăng nhập quản trị</h1>
        </header>
        <div className={styles.formRegion}>
          <Suspense
            fallback={
              <p className={styles.loading} role="status">
                Đang tải biểu mẫu…
              </p>
            }
          >
            <LoginContent searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
