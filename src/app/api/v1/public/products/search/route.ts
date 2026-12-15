import { connection } from "next/server";
import { getSupabaseClient } from "@/server/db/client";

export async function GET() {
  await connection();
  const { data, error } = await getSupabaseClient()
    .from("products")
    .select("slug, name, image, price")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) return new Response(null, { status: 503 });
  return Response.json(data, {
    headers: { "Cache-Control": "private, max-age=60" },
  });
}
