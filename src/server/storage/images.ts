import "server-only";
import { getPrivilegedSupabaseClient } from "@/server/db/client";

export function imageStore(bucket: string) {
  const storage = getPrivilegedSupabaseClient().storage.from(bucket);
  function publicUrl(path: string) {
    return storage.getPublicUrl(path).data.publicUrl;
  }
  return {
    async upload(folder: string, file: File) {
      if (file.type !== "image/webp" || file.size < 20 || file.size > 2097152) {
        throw new Error("Invalid image");
      }
      const bytes = await file.arrayBuffer();
      const header = new DataView(bytes);
      if (
        header.getUint32(0) !== 0x52494646 ||
        header.getUint32(4, true) !== file.size - 8 ||
        header.getUint32(8) !== 0x57454250 ||
        ![0x56503820, 0x5650384c, 0x56503858].includes(header.getUint32(12))
      ) {
        throw new Error("Invalid WebP");
      }
      const path = `${folder}/${crypto.randomUUID()}.webp`;
      const { error } = await storage.upload(path, bytes, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });
      if (error) throw error;
      return publicUrl(path);
    },
    async remove(url: string) {
      // A category may have been renamed since this image was uploaded.
      const prefix = publicUrl("");
      const path = url.slice(prefix.length);
      if (
        !url.startsWith(prefix) ||
        !/^[a-z0-9-]{1,120}\/[a-f0-9-]{36}\.webp$/.test(path)
      )
        return;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const { error } = await storage.remove([path]);
          if (!error) return;
        } catch {
          // A failed cleanup must never undo a successful save.
        }
      }
      console.error("Image cleanup failed", bucket, path);
    },
  };
}
