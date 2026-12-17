import "server-only";
import { getSchema } from "@tiptap/core";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TextAlign } from "@tiptap/extension-text-align";
import { StarterKit } from "@tiptap/starter-kit";

const schema = getSchema([
  StarterKit,
  Image,
  Highlight.configure({ multicolor: true }),
  TaskList,
  TaskItem.configure({ nested: true }),
  Subscript,
  Superscript,
  TextAlign.configure({ types: ["heading", "paragraph"] }),
]);
export function validateContent(raw: string, optional = false) {
  try {
    const doc = schema.nodeFromJSON(JSON.parse(raw));
    doc.check();
    if (doc.type.name !== "doc" || (!optional && !doc.textContent.trim()))
      return null;
    doc.descendants((node) => {
      if (
        node.type.name === "image" &&
        (typeof node.attrs.src !== "string" ||
          !/^(https:\/\/|\/images\/)/.test(node.attrs.src))
      )
        throw Error();
    });
    return doc.toJSON();
  } catch {
    return null;
  }
}
