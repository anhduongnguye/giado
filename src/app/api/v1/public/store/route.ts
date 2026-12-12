import { connection } from "next/server";
import { getStoreProfile } from "@/server/store/store.service";

export async function GET() {
  await connection();

  try {
    const store = await getStoreProfile();

    if (!store) {
      return Response.json(
        { message: "Chưa có thông tin cửa hàng." },
        { status: 404 },
      );
    }

    return Response.json({ data: store });
  } catch (error) {
    console.error("Failed to read the store profile", error);
    return Response.json(
      { message: "Không thể tải thông tin cửa hàng." },
      { status: 500 },
    );
  }
}
