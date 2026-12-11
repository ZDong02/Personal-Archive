# Design Tokens

`design/tokens.css` 是视觉数值的唯一真相源。本文件解释取值、用途与已记录的实现决策；两者冲突时以 `tokens.css` 为准，并按 21 章流程修正。

## 1. 色彩（9 个 token）

WCAG 2.2 对比度已用公式实测，数值与文档 4.2 一致。

| Token | 值 | on `paper` #F5F2EC | on `paper-alt` #EEEAE2 | 用途 |
|---|---|---|---|---|
| `--color-paper` | `#F5F2EC` | — | — | 主背景 |
| `--color-paper-alt` | `#EEEAE2` | — | — | 次级背景、区块分隔、占位板 |
| `--color-ink` | `#242321` | 14.05 | 13.09 | 主文字、标题 |
| `--color-ink-muted` | `#6B665C` | 5.11 | 4.76 | 图注、日期、元信息 |
| `--color-ink-subtle` | `#8C8375` | 3.35 | 3.12 | 仅 ≥24px 文本、图标、控件边框 |
| `--color-rule` | `#DED9D0` | 1.26 | 1.17 | 装饰 hairline |
| `--color-rule-strong` | `#8C8375` | 3.35 | 3.12 | 输入框与控件边界 |
| `--color-accent` | `#A66F58` | 3.73 | 3.48 | 仅装饰、≥24px 文本、非文本状态 |
| `--color-accent-text` | `#8F5C42` | 4.98 | 4.63 | 链接、小字强调、focus ring |

永久禁用：`#A49D91`（2.41:1）、`#888176`（3.45:1，仅够大文本/非文本）。

## 2. 字体

| 角色 | 家族 | 文件 | 用途 |
|---|---|---|---|
| Display Serif | Source Serif 4 + Noto Serif SC | `SourceSerif4-latin.woff2`、`noto-serif-sc-{0..3}.woff2` | display-1 / display-2 / h1 / 年份 |
| Text Sans | Inter + Noto Sans SC | `Inter-latin.woff2`、`noto-sans-sc-{0..3}.woff2` | 正文、UI、图注、后台 |
| Numeric | Text Sans + `tabular-nums` | — | 日期、编号、表格 |

- 西文在前、中文兜底；字体栈在 `app/globals.css` 的 `:root` 中拼接 `next/font` 变量。
- 全部自托管；`next/font/local`，`display: "swap"`。
- 中文子集：思源黑体 400 与思源宋体 500 各取「站点用字 + 1200 常用字」，共 1200 个去重汉字，各 4 片；第 0 片固定为 HOME 首屏用字（461 字），其余 3 片按码位三等分。
- 实测单片大小（字节）：

| 分片 | Sans 400 | Serif 500 |
|---|---|---|
| 0（HOME 首屏） | 65,572 | 84,112 |
| 1 | 32,796 | 43,016 |
| 2 | 39,912 | 50,868 |
| 3 | 43,988 | 56,236 |

- `preload: false` 用于 8 个中文字片；浏览器按 `unicode-range` 按需下载。两个西文字体（48KB / 119.5KB）预载。
- 常用字表来源：FrequencyWords `zh_cn_50k`（OpenSubtitles 2018）去重汉字按频率排序。
- 生成脚本：`scripts/build-font-subset.ts`；`unicode-range` 来自实际子集结果，写入 `design/fonts/subset-ranges.json`。
- `next/font` 要求参数静态可分析，因此 `lib/fonts.ts` 内联 8 个 range 字面量；`tests/fonts.test.ts` 校验它们与 JSON 一致。

**记录（本版实现值，文档未给数值）**：正文与标题子集均为「站点用字 + 1200 常用字」共 1200 字。3500 字时第 0–3 片实测 124–174KB，超出 120KB 上限，因此先降为 2600/2000 字，最终因移动端 LCP 不达标改为站点用字优先的 1200 字方案（mobile Lighthouse Performance 93）。随后按 D-013 将第 0 片改为 HOME 首屏用字（461 字），首屏实际只下载 3 个字体文件（2 西文 + 1 黑体片），单片最大 84,112 字节。站点文案用字全部命中；生僻字回退系统中文字体。

## 3. 字号与排版

| Token | 字号 | line-height | tracking | 字重 |
|---|---|---|---|---|
| display-1 | clamp(2.75rem, 6vw, 5.5rem) | 1.02 | -0.02em | 500 |
| display-2 | clamp(2.25rem, 4.5vw, 3.75rem) | 1.08 | -0.015em | 500 |
| h1 | clamp(1.875rem, 3vw, 2.75rem) | 1.15 | -0.01em | 500 |
| h2 | clamp(1.5rem, 2.2vw, 2rem) | 1.25 | 0 | 500 |
| h3 | 1.3125rem | 1.35 | 0 | 500 |
| body-lg | 1.125rem | 1.85 | 0 | 400 |
| body | 1rem | 1.85 | 0 | 400 |
| small | 0.875rem | 1.7 | 0 | 400 |
| label | 0.75rem | 1.6 | 0.08em（中文 0） | 500 |
| table-head | 0.6875rem | 1.6 | 0.08em | 500 |

正文最大行长 `--measure: 34em`。段落间距 1.85em，首行不缩进。`palt` 仅用于 `.display`。

## 4. 间距、栅格、断点

- 间距刻度：4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128 / 160 / 200（`--spacing: 4px`）。
- 页边距：64 / 40 / 20px；gutter：32 / 24 / 16px。
- 栅格：≥1024 12 栏；768–1023 8 栏；<768 4 栏。
- 内容最大宽 1440px，1920 视口居中。
- 区块间距只用 96 / 128 / 160 中的两档；HOME 使用 96（A）与 128（B）。
- hero 文字块距底 20 / 40 / 64px，由 `.hero-bottom` 定义（40px 不在间距刻度内，14.2 单独要求）。

## 5. 圆角、阴影、层级、动效

- 圆角默认 0；按钮与输入框 ≤2px；无 `rounded-lg` 及以上。
- 阴影只允许灯箱与导航浮层：`--shadow-lift`。
- 层级：content 0 / sticky 10 / overlay 20 / lightbox 30 / modal 40。
- 动效：state 120ms / hover 200ms / enter 320ms / reveal 900ms；唯一缓动 `cubic-bezier(0.2, 0, 0, 1)`。
- Tailwind 的 `transition-*` 工具类通过 `--default-transition-duration` 与 `--default-transition-timing-function` 指向同一组值。

## 6. 变更流程

新增或修改 token：`design/CHANGELOG-tokens.md` 提案 → 复算两组背景上的对比度 → 改 `tokens.css` 并同步本文件 → 跑 F1–F6 与视觉回归 → PR 说明。禁止新增第三档区块间距、第二种缓动、第二种阴影、>2px 圆角。
