/**
 * 极简 markdown 块解析（后台编辑器承诺的子集：标题、段落、列表、引用、代码、链接）。
 * 纯函数、无依赖；fixtures 的纯段落（无标记）解析结果与原行为一致。
 */

export type MarkdownBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; lines: string[] };

export type InlineToken = string | { type: "link"; text: string; href: string };

const LINK_PATTERN = /\[([^\]]+)\]\(([^()\s]+)\)/g;
const SAFE_HREF = /^(https?:\/\/|\/|#|mailto:)/i;

/** 解析行内链接 [text](href)；不安全协议按纯文本保留，不做 HTML 转义（React 输出层负责）。 */
export function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let cursor = 0;
  LINK_PATTERN.lastIndex = 0;
  for (let match = LINK_PATTERN.exec(text); match; match = LINK_PATTERN.exec(text)) {
    if (match.index > cursor) tokens.push(text.slice(cursor, match.index));
    if (SAFE_HREF.test(match[2])) {
      tokens.push({ type: "link", text: match[1], href: match[2] });
    } else {
      tokens.push(match[0]);
    }
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) tokens.push(text.slice(cursor));
  return tokens;
}

const LIST_MARKER = /^[-*]\s+/;
const QUOTE_MARKER = /^>\s?/;
const HEADING_MARKER = /^(#{1,3})\s+/;

/** 把一个块（空行分隔的原始文本）解析为结构化块。 */
export function parseBlock(raw: string): MarkdownBlock | null {
  const lines = raw.replace(/\r\n?/g, "\n").split("\n");
  const first = lines[0] ?? "";

  const fence = first.match(/^```(\S*)\s*$/);
  if (fence) {
    const body: string[] = [];
    for (let index = 1; index < lines.length; index++) {
      if (lines[index].startsWith("```")) break;
      body.push(lines[index]);
    }
    return { type: "code", lines: body };
  }

  const heading = first.match(HEADING_MARKER);
  if (heading) {
    return {
      type: "heading",
      level: heading[1].length <= 2 ? 2 : 3,
      text: first.slice(heading[0].length),
    };
  }

  if (lines.every((line) => LIST_MARKER.test(line))) {
    return { type: "list", items: lines.map((line) => line.replace(LIST_MARKER, "")) };
  }
  if (lines.every((line) => QUOTE_MARKER.test(line) || line === ">")) {
    return { type: "quote", text: lines.map((line) => line.replace(QUOTE_MARKER, "")).join("") };
  }

  return { type: "paragraph", text: lines.join("") };
}

/** 把整篇正文拆成块并解析；空块丢弃。 */
export function parseMarkdown(source: string): MarkdownBlock[] {
  return source
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 0)
    .map((chunk) => parseBlock(chunk))
    .filter((block): block is MarkdownBlock => block !== null);
}
