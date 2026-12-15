import type { Metadata } from "next";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getRememberedAdminLogin,
  isAdminConfigured,
} from "@/server/admin/admin.auth";
import styles from "./login.module.css";
import { LoginError } from "./login-error";

export const metadata: Metadata = {
  title: "Đăng nhập quản trị | MAKI",
  icons: { icon: "/images/maki-drum.svg" },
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
    <form className="space-y-4" method="post" action="/api/v1/admin/auth/login">
      <div className="space-y-2">
        <Label htmlFor="username">Tài khoản</Label>
        <Input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Nhập tài khoản"
          defaultValue={rememberedLogin}
          maxLength={254}
          aria-describedby={
            loginError || serviceError ? "login-error" : undefined
          }
          disabled={!configured}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Mật khẩu</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Nhập mật khẩu"
          maxLength={128}
          aria-describedby={
            loginError || serviceError ? "login-error" : undefined
          }
          disabled={!configured}
          required
        />
      </div>
      <div className="flex items-center gap-2">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            className="size-4 accent-primary"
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
      {configured && (loginError || serviceError) && (
        <LoginError
          message={
            loginError
              ? "Tài khoản hoặc mật khẩu không đúng."
              : "Chưa thể kiểm tra tài khoản. Vui lòng thử lại."
          }
        />
      )}
      {!configured && (
        <p className={styles.notice} role="status">
          Tài khoản quản trị đang chờ cấu hình.
        </p>
      )}
      <Button className="w-full" type="submit" disabled={!configured} size="lg">
        Đăng nhập
      </Button>
    </form>
  );
}

export default function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/dang-nhap">) {
  return (
    <main className="admin-design-system grid min-h-svh place-items-center bg-background px-4 py-10 text-foreground">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <CardHeader className="items-center px-0 pt-0 text-center">
          <svg
            className="mb-4 h-auto w-48 text-foreground"
            viewBox="0 0 302 80"
            fill="currentColor"
            role="img"
          >
            <title>MAKI – Cộng tác cùng phát triển</title>
            <path fillRule="evenodd" d="M0 0H72L0 72ZM12 12V43L43 12Z" />
            <path d="M8 80 80 8V56H68V37L37 68H80V80Z" />
            <path d="M96 55V1H110L127 35 144 1H158V55H147V19L132 49H122L107 19V55Z" />
            <path
              fillRule="evenodd"
              d="M164 55 183 1H198L217 55H205L201 44H180L176 55ZM183 34H198L190.5 12Z"
            />
            <path d="M224 1H235V24L256 1H270L246 27L271 55H256L235 31V55H224ZM289 1H301V55H289Z" />
            <text
              x="96"
              y="75"
              textLength="206"
              lengthAdjust="spacingAndGlyphs"
              fontSize="16"
              fontWeight="500"
            >
              Cộng tác cùng phát triển
            </text>
          </svg>
          <CardTitle className="text-2xl" id="login-title">
            Đăng nhập quản trị
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 px-0 pb-0">
          <Suspense
            fallback={
              <p className={styles.loading} role="status">
                Đang tải biểu mẫu…
              </p>
            }
          >
            <LoginContent searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}
