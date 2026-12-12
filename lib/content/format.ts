import type { ContentRatio } from "./types";

const RATIO_VALUES: ReadonlyArray<{ ratio: ContentRatio; value: number }> = [
  { ratio: "4/5", value: 4 / 5 },
  { ratio: "3/2", value: 3 / 2 },
  { ratio: "1/1", value: 1 },
  { ratio: "2/3", value: 2 / 3 },
  { ratio: "16/9", value: 16 / 9 },
  { ratio: "4/3", value: 4 / 3 },
  { ratio: "3/4", value: 3 / 4 },
];

/** 任意宽高就近映射到版式槽位比例；用于 DB 媒体行驱动 HOME moments / GALLERY。 */
export function ratioFor(width: number, height: number): ContentRatio {
  if (width <= 0 || height <= 0) return "3/2";
  const actual = width / height;
  let best = RATIO_VALUES[0];
  for (const entry of RATIO_VALUES) {
    if (Math.abs(entry.value - actual) < Math.abs(best.value - actual)) best = entry;
  }
  return best.ratio;
}

/** ISO 时间戳或 date 字符串 → "YYYY.MM.DD"。 */
export function formatDotDate(value: string): string {
  return value.slice(0, 10).replaceAll("-", ".");
}

/** ISO 时间戳 → "YYYY.MM"（画廊月份筛选）。 */
export function formatDotMonth(value: string): string {
  return value.slice(0, 7).replaceAll("-", ".");
}

/** 阅读时长估算：按中文正文约 500 字/分钟，至少 1 分钟。 */
export function readingMinutesFor(text: string): number {
  return Math.max(1, Math.round([...text].length / 500));
}
