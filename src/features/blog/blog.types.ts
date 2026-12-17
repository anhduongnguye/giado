import type { JSONContent } from "@tiptap/core";
import type { Database } from "@/server/db/database.types";

export type PostRow = Database["public"]["Tables"]["posts"]["Row"];
export type BlogPost = Omit<PostRow, "id" | "is_active" | "content"> & {
  content: JSONContent;
  excerpt: string;
};
export function excerptOf(doc: JSONContent) {
  const paragraph = doc.content?.find(
    (node) =>
      node.type === "paragraph" && node.content?.some((child) => child.text),
  );
  const text =
    paragraph?.content
      ?.map((child) => child.text ?? " ")
      .join("")
      .trim() ?? "";
  return text.length > 220 ? `${text.slice(0, 217)}…` : text;
}
