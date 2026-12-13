import { redirect } from "next/navigation";

export default async function LegacyCheckoutPage({
  params,
}: PageProps<"/thanh-toan/[slug]">) {
  const { slug } = await params;
  redirect(`/dat-hang?mua-ngay=${encodeURIComponent(slug)}`);
}
