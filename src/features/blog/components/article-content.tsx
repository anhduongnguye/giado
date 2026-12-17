import type { JSONContent } from "@tiptap/core";
import Image from "next/image";
import { Children, createElement, type ReactNode } from "react";

function render(node: JSONContent): ReactNode {
  const attrs = node.attrs ?? {};
  const children = Children.toArray(node.content?.map(render));
  const textAlign = ["left", "center", "right", "justify"].includes(
    attrs.textAlign,
  )
    ? attrs.textAlign
    : undefined;
  switch (node.type) {
    case "text": {
      let value: ReactNode = node.text;
      for (const mark of node.marks ?? []) {
        const tag = (
          {
            bold: "strong",
            italic: "em",
            underline: "u",
            strike: "s",
            code: "code",
            subscript: "sub",
            superscript: "sup",
          } as Record<string, string>
        )[mark.type];
        if (tag && typeof tag === "string")
          value = createElement(tag, null, value);
        if (
          mark.type === "link" &&
          /^(https?:\/\/|mailto:|tel:|\/[^/])/i.test(mark.attrs?.href)
        )
          value = (
            <a
              className="text-blue-800 underline"
              href={mark.attrs?.href}
              rel="noreferrer"
            >
              {value}
            </a>
          );
        if (mark.type === "highlight") {
          const color = mark.attrs?.color;
          value = (
            <mark
              style={{
                backgroundColor:
                  /^(#[a-f\d]{3,8}|var\(--tt-color-highlight-[a-z]+\))$/i.test(
                    color,
                  )
                    ? color
                    : undefined,
              }}
            >
              {value}
            </mark>
          );
        }
      }
      return value;
    }
    case "paragraph":
      return <p style={{ textAlign }}>{children}</p>;
    case "heading":
      return createElement(
        `h${Math.max(2, Math.min(6, Number(attrs.level) || 2))}`,
        {
          style: { textAlign },
          className:
            "pt-3 text-2xl font-semibold leading-tight tracking-tight text-[#29372f]",
        },
        children,
      );
    case "bulletList":
      return <ul className="list-disc space-y-2 pl-6">{children}</ul>;
    case "orderedList":
      return (
        <ol
          start={Number(attrs.start) || 1}
          className="list-decimal space-y-2 pl-6"
        >
          {children}
        </ol>
      );
    case "taskList":
      return <ul className="space-y-2">{children}</ul>;
    case "taskItem":
      return (
        <li className="flex items-baseline gap-2">
          <input disabled type="checkbox" checked={!!attrs.checked} />
          <div>{children}</div>
        </li>
      );
    case "listItem":
      return <li>{children}</li>;
    case "blockquote":
      return (
        <blockquote className="border-l-4 border-stone-300 pl-5 italic">
          {children}
        </blockquote>
      );
    case "codeBlock":
      return (
        <pre className="overflow-auto rounded-lg bg-stone-100 p-4">
          <code>{children}</code>
        </pre>
      );
    case "hardBreak":
      return <br />;
    case "horizontalRule":
      return <hr />;
    case "image":
      return typeof attrs.src === "string" &&
        /^(https:\/\/|\/images\/)/.test(attrs.src) ? (
        <Image
          unoptimized
          width={1200}
          height={675}
          className="h-auto w-full rounded-xl"
          alt={attrs.alt ?? ""}
          src={attrs.src}
        />
      ) : null;
    default:
      return children;
  }
}
export function ArticleContent({ doc }: { doc: JSONContent }) {
  return (
    <div className="article-content mt-9 space-y-6 text-base leading-8 text-stone-700 sm:text-lg [overflow-wrap:anywhere]">
      {render(doc)}
    </div>
  );
}
