import Link from "next/link";
import { parseInline, parseBlock, parseMarkdown } from "@/lib/content/markdown";

/**
 * 正文块渲染：输入为原始文本块数组（fixtures 段落或 DB markdown 文本）。
 * 放在 components/content/ 而非 primitives：DB 正文用字不可预先子集化，
 * 也不属于固定 UI 文案（字体首屏扫描因此不覆盖本目录与 lib/content 的数据文件）。
 */

function Inline({ text }: { text: string }) {
  const tokens = parseInline(text);
  return (
    <>
      {tokens.map((token, index) =>
        typeof token === "string" ? (
          token
        ) : token.href.startsWith("/") ? (
          <Link
            key={index}
            href={token.href}
            className="text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
          >
            {token.text}
          </Link>
        ) : (
          <a
            key={index}
            href={token.href}
            className="text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
          >
            {token.text}
          </a>
        ),
      )}
    </>
  );
}

function MarkdownBlock({ raw, paragraphClassName }: { raw: string; paragraphClassName?: string }) {
  const block = parseBlock(raw);
  if (!block) return null;

  switch (block.type) {
    case "heading":
      return block.level === 2 ? (
        <h2 className="mt-8 text-h2 text-ink">{block.text}</h2>
      ) : (
        <h3 className="mt-8 text-h3 text-ink">{block.text}</h3>
      );
    case "quote":
      return (
        <blockquote className="border-l-2 border-rule pl-4 text-ink-muted">
          <Inline text={block.text} />
        </blockquote>
      );
    case "list":
      return (
        <ul className="list-disc pl-4">
          {block.items.map((item, index) => (
            <li key={index}>
              <Inline text={item} />
            </li>
          ))}
        </ul>
      );
    case "code":
      return (
        <pre className="overflow-x-auto border border-rule bg-paper-alt p-4 font-mono text-small">
          <code>{block.lines.join("\n")}</code>
        </pre>
      );
    default:
      return <p className={paragraphClassName}>{block.text ? <Inline text={block.text} /> : null}</p>;
  }
}

export function MarkdownBlocks({
  blocks,
  paragraphClassName,
}: {
  blocks: string[];
  paragraphClassName?: string;
}) {
  return (
    <>
      {blocks.map((raw, index) => (
        <MarkdownBlock key={index} raw={raw} paragraphClassName={paragraphClassName} />
      ))}
    </>
  );
}

export { parseMarkdown };
