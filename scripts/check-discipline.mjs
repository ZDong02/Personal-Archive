#!/usr/bin/env node
/**
 * F4 / F5 检查（文档附录 C.2），跨平台实现。
 * 只扫描 app/ 与 components/ 下的 .ts/.tsx；design/tokens.css 是 token 定义处，不参与。
 * 命中任意规则即退出码 1。
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOTS = ["app", "components"];
const EXTENSIONS = new Set([".ts", ".tsx"]);

const RULES = [
  {
    id: "F4-color",
    description: "颜色字面量",
    re: /#[0-9A-Fa-f]{6}\b/g,
  },
  {
    id: "F4-space",
    description: "禁用间距步进 / 任意 px 值",
    re: /\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|space-[xy])-(?:5|7|9|10|11|13|20)\b|\[[0-9]+px\]/g,
  },
  {
    id: "F4-shape",
    description: "禁用圆角 / 阴影",
    re: /rounded-(?:md|lg|xl|2xl|3xl|full)|shadow-(?:sm|md|lg|xl|2xl)/g,
  },
  {
    id: "F4-z",
    description: "任意 z-index",
    re: /z-\[[^\]]+\]|z-50/g,
  },
  {
    id: "F5-slop",
    description: "反 AI-slop 视觉指纹",
    re: /transition-all|backdrop-blur|from-purple|to-indigo|animate-pulse|scale-1(?:1|2[05])|text-blue/g,
  },
  {
    id: "F5-copy",
    description: "空洞文案 / 红色状态块",
    re: /Lorem ipsum|示例文章|这里是简介|了解更多|Learn more|border-red|bg-red-/g,
  },
];

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (entry === "node_modules" || entry.startsWith(".")) continue;
      yield* walk(full);
    } else if (EXTENSIONS.has(path.extname(entry))) {
      yield full;
    }
  }
}

const hits = [];
for (const root of ROOTS) {
  for (const file of walk(root)) {
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const rule of RULES) {
        rule.re.lastIndex = 0;
        if (rule.re.test(line)) {
          hits.push(`${file}:${index + 1}  [${rule.id}] ${rule.description}\n    ${line.trim()}`);
        }
      }
    });
  }
}

if (hits.length > 0) {
  console.error(`F4/F5 命中 ${hits.length} 处：\n`);
  console.error(hits.join("\n"));
  process.exit(1);
}

console.log("F4/F5 clean: 0 hits.");
