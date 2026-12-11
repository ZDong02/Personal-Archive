import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const ranges = JSON.parse(
  readFileSync(path.join(root, "design", "fonts", "subset-ranges.json"), "utf8"),
) as Record<"sans" | "serif", Record<string, string>>;
const fontsSource = readFileSync(path.join(root, "lib", "fonts.ts"), "utf8");
const firstScreen = readFileSync(
  path.join(root, "design", "fonts", "first-screen-chars.txt"),
  "utf8",
).trim();

function inRanges(value: string, codePoint: number): boolean {
  return value.split(",").some((part) => {
    const match = part.trim().match(/^U\+([0-9A-F]+)(?:-([0-9A-F]+))?$/);
    if (!match) return false;
    const low = Number.parseInt(match[1], 16);
    const high = match[2] ? Number.parseInt(match[2], 16) : low;
    return codePoint >= low && codePoint <= high;
  });
}

describe("font subsets", () => {
  it("每个字族 4 片，unicode-range 与生成结果一致", () => {
    for (const family of ["sans", "serif"] as const) {
      expect(Object.keys(ranges[family])).toEqual(["0", "1", "2", "3"]);
      for (const index of ["0", "1", "2", "3"]) {
        const value = ranges[family][index];
        // next/font 要求静态参数，lib/fonts.ts 内联同一字符串；不一致即视为漂移。
        expect(fontsSource).toContain(JSON.stringify(value));
      }
    }
  });

  it("单片 ≤ 120KB，且 4 片均存在", () => {
    for (const family of ["sans", "serif"] as const) {
      for (const index of ["0", "1", "2", "3"]) {
        const file = path.join(root, "design", "fonts", `noto-${family}-sc-${index}.woff2`);
        const { size } = statSync(file);
        expect(size, file).toBeLessThanOrEqual(120 * 1024);
        expect(size, file).toBeGreaterThan(0);
      }
    }
  });

  it("HOME 首屏用字全部命中第 0 片，且分片区间互不重叠", () => {
    for (const family of ["sans", "serif"] as const) {
      for (const ch of firstScreen) {
        const codePoint = ch.codePointAt(0)!;
        expect(inRanges(ranges[family]["0"], codePoint), `${family} 首屏缺字：${ch}`).toBe(true);
        for (const index of ["1", "2", "3"]) {
          expect(
            inRanges(ranges[family][index], codePoint),
            `${family} 分片 ${index} 与首屏重叠：${ch}`,
          ).toBe(false);
        }
      }
    }
  });

  it("中文分片不参与 preload，西文自带 licensing", () => {
    expect(fontsSource.match(/preload: false/g)?.length).toBeGreaterThanOrEqual(8);
    for (const license of [
      "LICENSE-Inter.txt",
      "LICENSE-SourceSerif4.txt",
      "LICENSE-NotoSansSC.txt",
      "LICENSE-NotoSerifSC.txt",
    ]) {
      expect(statSync(path.join(root, "design", "fonts", license)).size).toBeGreaterThan(0);
    }
  });
});
