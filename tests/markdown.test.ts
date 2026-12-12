import { describe, expect, it } from "vitest";
import { parseBlock, parseInline, parseMarkdown } from "@/lib/content/markdown";

describe("parseBlock", () => {
  it("纯段落原样保留（fixtures 行为不变）", () => {
    expect(parseBlock("雨是傍晚停的。")).toEqual({ type: "paragraph", text: "雨是傍晚停的。" });
  });

  it("标题映射到 h2/h3", () => {
    expect(parseBlock("## 小节")).toEqual({ type: "heading", level: 2, text: "小节" });
    expect(parseBlock("### 子项")).toEqual({ type: "heading", level: 3, text: "子项" });
    expect(parseBlock("# 大标题")).toEqual({ type: "heading", level: 2, text: "大标题" });
  });

  it("列表与引用", () => {
    expect(parseBlock("- 第一\n- 第二")).toEqual({ type: "list", items: ["第一", "第二"] });
    expect(parseBlock("> 引用一行")).toEqual({ type: "quote", text: "引用一行" });
  });

  it("代码围栏", () => {
    expect(parseBlock("```\nconst a = 1;\nconst b = 2;\n```")).toEqual({
      type: "code",
      lines: ["const a = 1;", "const b = 2;"],
    });
  });
});

describe("parseMarkdown", () => {
  it("按空行拆块，空块丢弃", () => {
    const blocks = parseMarkdown("第一段。\n\n## 标题\n\n- 甲\n- 乙\n\n\n\n第二段。");
    expect(blocks.map((block) => block.type)).toEqual([
      "paragraph",
      "heading",
      "list",
      "paragraph",
    ]);
  });
});

describe("parseInline", () => {
  it("解析站内与站外链接", () => {
    const tokens = parseInline("见[日志](/journal/a)与[站点](https://example.com)。");
    expect(tokens).toEqual([
      "见",
      { type: "link", text: "日志", href: "/journal/a" },
      "与",
      { type: "link", text: "站点", href: "https://example.com" },
      "。",
    ]);
  });

  it("不安全协议按纯文本保留", () => {
    expect(parseInline("[点我](javascript:alert(1))")).toEqual(["[点我](javascript:alert(1))"]);
  });
});
