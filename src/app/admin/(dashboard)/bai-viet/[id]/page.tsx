import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { getPrivilegedSupabaseClient } from "@/server/db/client";
import { PostEditor } from "../post-editor";

async function Edit({ params }: PageProps<"/admin/bai-viet/[id]">) {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");
  const { id } = await params;
  if (id === "them") return <PostEditor key={id} />;
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("posts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) notFound();
  return <PostEditor post={data} key={id} />;
}
export default function Page(props: PageProps<"/admin/bai-viet/[id]">) {
  return (
    <Suspense fallback={<p>Đang tải bài viết…</p>}>
      <Edit {...props} />
    </Suspense>
  );
}
