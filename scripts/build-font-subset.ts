/**
 * build-font-subset.ts
 * 生成自托管中文字体子集与 unicode-range 清单（文档 4.3.2 / 附录 A.1–A.2）。
 *
 * 输入（缺失时自动下载）：
 *   design/fonts/src/NotoSansSC-VF.ttf    Google Fonts, OFL-1.1
 *   design/fonts/src/NotoSerifSC-VF.ttf   Google Fonts, OFL-1.1
 *   design/fonts/src/zh_cn_50k.txt        FrequencyWords (OpenSubtitles 2018)
 *
 * 输出：
 *   design/fonts/noto-sans-sc-{0..3}.woff2   正文 400；第 0 片为 HOME 首屏用字，其余 3 片均分剩余字表
 *   design/fonts/noto-serif-sc-{0..3}.woff2  标题 500；同上
 *   design/fonts/first-screen-chars.txt      HOME 首屏汉字清单（生成物，供审计）
 *   design/fonts/subset-ranges.json          从实际子集结果计算，禁止手写
 *
 * 首屏片：只收录 HOME 文案（fixtures/demo-home.json、HOME 组件树、共享基元与布局）里的汉字，
 * 让首屏只下载 1 个黑体片 + 1 个宋体片（加 2 个西文共 4 个文件），同时每片 ≤120KB。
 * 其余字表 = 站点用字 + 频率表前 N 个汉字去重后按码位三等分。站点用字保证界面文案字形正确；
 * 常用字补足站长后续写入的普通中文。unicode-range 取每组在全局码位序列中的连续段，互不重叠。
 */
import { mkdir, readFile, readdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import subsetFont from "subset-font";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "design", "fonts", "src");
const OUT_DIR = path.join(ROOT, "design", "fonts");

const SANS_COUNT = 1200;
const SERIF_COUNT = 1200;
const MAX_SHARD_BYTES = 120 * 1024;

const PUNCTUATION = "，。、；：？！「」『』（）《》〈〉【】〔〕—…·“”‘’￥％";

const SOURCES = {
  sans: {
    file: "NotoSansSC-VF.ttf",
    url: "https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf",
  },
  serif: {
    file: "NotoSerifSC-VF.ttf",
    url: "https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf",
  },
  frequency: {
    file: "zh_cn_50k.txt",
    url: "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/zh_cn/zh_cn_50k.txt",
  },
  site: {
    file: "site-chars.txt",
    url: "", // 由仓库内文案生成；缺失时跳过，站点用字不依赖外部资源。
  },
};

async function ensureSource(file: string, url: string): Promise<Buffer> {
  const target = path.join(SRC_DIR, file);
  try {
    await stat(target);
  } catch {
    if (!url) return Buffer.alloc(0);
    console.log(`[fonts] downloading ${file}`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`download failed ${url}: ${res.status}`);
    await writeFile(target, Buffer.from(await res.arrayBuffer()));
  }
  return readFile(target);
}

/** HOME 首屏文案来源：fixture + HOME 组件树 + 共享基元 + 布局文案。 */
const FIRST_SCREEN_SOURCES = [
  "fixtures/demo-home.json",
  "app/layout.tsx",
  "app/(site)/page.tsx",
  "app/(site)/layout.tsx",
];

async function firstScreenHanzi(): Promise<Set<string>> {
  const files = [...FIRST_SCREEN_SOURCES];
  for (const file of await readdir(path.join(ROOT, "components", "sections"))) {
    if (
      file.startsWith("home-") ||
      file === "site-header.tsx" ||
      file === "site-footer.tsx" ||
      file === "section-intro.tsx"
    ) {
      files.push(path.join("components", "sections", file));
    }
  }
  for (const file of await readdir(path.join(ROOT, "components", "primitives"))) {
    if (file.endsWith(".ts") || file.endsWith(".tsx")) files.push(path.join("components", "primitives", file));
  }
  // lib/content 只取类型与常量：数据层与 markdown 解析不含固定 UI 文案（D-019），
  // 新增文件不改变首屏字表，避免无谓的字体重生成。
  files.push(path.join("lib", "content", "types.ts"));
  files.push(path.join("lib", "content", "constants.ts"));

  const set = new Set<string>();
  for (const file of files) {
    const text = await readFile(path.join(ROOT, file), "utf8");
    for (const ch of text) {
      const cp = ch.codePointAt(0)!;
      if (cp >= 0x4e00 && cp <= 0x9fff) set.add(ch);
    }
  }
  return set;
}

/**
 * 从站点文案 + HOME 首屏 + 频率表提取共 count 个去重汉字（U+4E00–U+9FFF）。
 * 第 0 片固定为首屏用字；其余按码位三等分。
 */
function buildShards(
  frequency: string,
  siteChars: string,
  firstScreen: Set<string>,
  count: number,
): string[][] {
  const seenSet = new Set<string>();
  const add = (ch: string) => {
    const cp = ch.codePointAt(0)!;
    if (cp >= 0x4e00 && cp <= 0x9fff) seenSet.add(ch);
  };

  for (const ch of siteChars) add(ch);
  for (const ch of firstScreen) add(ch);
  for (const line of frequency.split("\n")) {
    for (const ch of line.split(" ", 1)[0] ?? "") {
      add(ch);
      if (seenSet.size >= count) break;
    }
    if (seenSet.size >= count) break;
  }

  const sorted = [...seenSet].sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!);
  const first = sorted.filter((ch) => firstScreen.has(ch));
  const rest = sorted.filter((ch) => !firstScreen.has(ch));
  console.log(`[fonts] ${sorted.length} unique hanzi (${first.length} first-screen)`);

  const shards: string[][] = [first];
  for (let i = 0; i < 3; i++) {
    const start = Math.floor((rest.length * i) / 3);
    const end = Math.floor((rest.length * (i + 1)) / 3);
    shards.push(rest.slice(start, end));
  }
  return shards;
}

/**
 * 每组取「在全局码位序列中连续归属同一组」的区段作为 unicode-range。
 * 各组区段互不重叠，避免首屏因区间重叠重复下载其他分片；
 * 区段内的空档只会命中本组字体后按字形回退到系统字体。
 */
function rangesByOwner(groups: string[][]): string[] {
  const owner = new Map<number, number>();
  groups.forEach((group, index) => {
    for (const ch of group) owner.set(ch.codePointAt(0)!, index);
  });

  const points = [...owner.keys()].sort((a, b) => a - b);
  const runs: Array<Array<[number, number]>> = groups.map(() => []);
  let current = -1;
  for (const cp of points) {
    const index = owner.get(cp)!;
    if (index === current) {
      runs[index][runs[index].length - 1][1] = cp;
    } else {
      runs[index].push([cp, cp]);
      current = index;
    }
  }

  const hex = (n: number) => n.toString(16).toUpperCase();
  return runs.map((list) =>
    list
      .map(([a, b]) => (a === b ? `U+${hex(a)}` : `U+${hex(a)}-${hex(b)}`))
      .join(", "),
  );
}

async function buildFamily(
  family: "sans" | "serif",
  font: Buffer,
  groups: string[][],
  weight: number,
): Promise<Record<string, string>> {
  const shards = groups.map((group, index) => (index === 0 ? [...group, ...PUNCTUATION] : group));
  const rangeStrings = rangesByOwner(shards);
  const ranges: Record<string, string> = {};
  for (let i = 0; i < shards.length; i++) {
    const out = await subsetFont(font, shards[i].join(""), {
      targetFormat: "woff2",
      variationAxes: { wght: weight },
      noHinting: true,
      keepFeatures: ["kern", "liga", "locl", "ccmp", "palt"],
    });
    const name = `noto-${family}-sc-${i}.woff2`;
    await writeFile(path.join(OUT_DIR, name), out);
    ranges[String(i)] = rangeStrings[i];
    const kb = (out.length / 1024).toFixed(1);
    console.log(`[fonts] ${name}: ${out.length} bytes (${kb} KiB), ${shards[i].length} chars`);
    if (out.length > MAX_SHARD_BYTES) {
      throw new Error(`${name} 超过 120KB 预算 (${out.length} bytes)`);
    }
  }
  return ranges;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  await mkdir(SRC_DIR, { recursive: true });

  const [sansFont, serifFont, frequency, siteChars] = await Promise.all([
    ensureSource(SOURCES.sans.file, SOURCES.sans.url),
    ensureSource(SOURCES.serif.file, SOURCES.serif.url),
    ensureSource(SOURCES.frequency.file, SOURCES.frequency.url),
    ensureSource(SOURCES.site.file, SOURCES.site.url),
  ]);

  const firstScreen = await firstScreenHanzi();
  const firstScreenText = [...firstScreen]
    .sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!)
    .join("");
  await writeFile(path.join(OUT_DIR, "first-screen-chars.txt"), `${firstScreenText}\n`);
  console.log(`[fonts] wrote first-screen-chars.txt (${firstScreen.size} hanzi)`);

  const sansRanges = await buildFamily(
    "sans",
    sansFont,
    buildShards(frequency.toString("utf8"), siteChars.toString("utf8"), firstScreen, SANS_COUNT),
    400,
  );
  const serifRanges = await buildFamily(
    "serif",
    serifFont,
    buildShards(frequency.toString("utf8"), siteChars.toString("utf8"), firstScreen, SERIF_COUNT),
    500,
  );

  await writeFile(
    path.join(OUT_DIR, "subset-ranges.json"),
    JSON.stringify({ sans: sansRanges, serif: serifRanges }, null, 2) + "\n",
  );
  console.log("[fonts] wrote design/fonts/subset-ranges.json");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
