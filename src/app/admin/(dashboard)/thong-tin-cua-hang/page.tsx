import { IconExternalLink } from "@tabler/icons-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Notice, Workspace } from "@/components/admin/workspace";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { listBanners } from "@/server/store/banners.repository";
import { readProfile } from "@/server/store/contact.repository";
import { BannerEditor } from "./banner-editor";
import { ProfileEditor } from "./profile-editor";

export const metadata = { title: "Thông tin cửa hàng | Quản trị" };
async function Profile() {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");
  const [profile, banners] = await Promise.all([
    readProfile().catch(() => undefined),
    listBanners().catch(() => null),
  ]);
  return (
    <>
      {profile === undefined ? (
        <Notice error="Không tải được thông tin liên hệ. Hãy tải lại trang." />
      ) : (
        <ProfileEditor initial={profile} />
      )}
      {banners ? (
        <BannerEditor initial={banners} />
      ) : (
        <Notice error="Không tải được banner. Hãy thử tải lại trang." />
      )}
    </>
  );
}
export default function Page() {
  return (
    <Workspace
      title="Thông tin cửa hàng"
      actions={
        <Link className="btn" href="/" target="_blank" rel="noreferrer">
          <IconExternalLink size={17} />
          Xem cửa hàng
        </Link>
      }
    >
      <div className="stack">
        <Suspense fallback={<p role="status">Đang tải thông tin…</p>}>
          <Profile />
        </Suspense>
      </div>
    </Workspace>
  );
}
