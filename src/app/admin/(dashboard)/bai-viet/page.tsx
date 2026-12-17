import { IconArticle, IconPlus } from "@tabler/icons-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Notice, Workspace } from "@/components/admin/workspace";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { getPrivilegedSupabaseClient } from "@/server/db/client";
import { PostTable } from "./post-table";
export const metadata = { title: "Bài viết | Quản trị" };
async function Posts() {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("posts")
    .select("id,slug,title,thumbnail,category,is_active,created_at")
    .order("created_at", { ascending: false })
    .order("slug");
  if (error)
    return <Notice error="Không tải được bài viết. Hãy thử tải lại trang." />;
  if (!data.length)
    return (
      <div className="card">
        <div className="empty">
          <IconArticle size={38} />
          <h2 className="empty-title">Chưa có bài viết</h2>
          <span>Chọn “Thêm bài viết” để bắt đầu bản nháp đầu tiên.</span>
        </div>
      </div>
    );
  return <PostTable posts={data} />;
}

export default function Page() {
  return (
    <Workspace
      title="Bài viết"
      actions={
        <Link href="/admin/bai-viet/them" className="btn btn-primary">
          <IconPlus size={18} />
          Thêm bài viết
        </Link>
      }
    >
      <Suspense fallback={<p role="status">Đang tải bài viết…</p>}>
        <Posts />
      </Suspense>
    </Workspace>
  );
}
