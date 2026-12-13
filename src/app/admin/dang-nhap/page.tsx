import "@fontsource/be-vietnam-pro/300.css";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getRememberedAdminLogin,
  isAdminConfigured,
} from "@/server/admin/admin.auth";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Đăng nhập quản trị | Giá đỡ điện thoại",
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
          <div className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              G
            </span>
            <span>giado.vn</span>
          </div>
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
