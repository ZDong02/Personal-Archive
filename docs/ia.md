# 信息架构

## 路由

| 路由 | 访问级别 | 渲染 | 索引 |
|---|---|---|---|
| `/`、`/about`、`/journal`、`/gallery`、`/collection`、`/garden` | ACTIVE / OWNER | RSC + 动态 | `noindex` |
| `/journal/[slug]`、`/gallery/[photo-id]`、`/collection/[category]/[collection-id]`、`/garden/[note-id]` | ACTIVE / OWNER | RSC + 动态 | `noindex` |
| `/login`、`/register`、`/forgot-password`、`/reset-password`、`/pending`、`/rejected`、`/suspended` | 公开 | 静态 + 客户端表单 | `noindex, nofollow` |
| `/admin/**` | OWNER | RSC + 动态 | `noindex, nofollow` |
| `/media/[id]` | ACTIVE / OWNER | Route Handler | `noindex` |
| `/api/**` | 按端点 | Route Handler | 不可抓取 |

主导航固定六项且顺序不可变：`HOME` · `ABOUT` · `JOURNAL` · `GALLERY` · `COLLECTION` · `GARDEN`。

## HOME

首屏高度：`min-height: max(100dvh, 640px)`。区块间距只用两档：A = 96px，B = 128px。

| 序号 | 区块 | 构图 | 跨栏 | 间距档 | 首屏高度 |
|---|---|---|---|---|---|
| 1 | HERO | L1（整幅 bleed 场 + 左下文字块） | 12 + 文字 5 | A | 100dvh（最低 640px） |
| 2 | ABOUT-TEASER | L4（左空 2） | 空 2 + 6 | A | — |
| 3 | SELECTED MOMENTS | L5（三行错落） | 5 / 4 / 3 | B | — |
| 4 | RECENT JOURNAL | L6（行式列表，4 行） | 12 | B | — |
| 5 | FEATURED COLLECTION | L2（左文右图） | 5 / 7 | A | — |
| 6 | GARDEN NOTES | L8（小图注式横条） | 3 / 9 | B | — |
| 7 | FOOTER | 通栏 | 12 | A | — |

构图多样性核对：L1 → L4 → L5 → L6 → L2 → L8，无连续两个区块使用同一构图。
首页硬性构图项：

- 主视觉为整幅 bleed 纸面场（真实照片归档前的占位），文字块贴左下，距左页边距与底部 64px（≥lg）。
- 全宽 1px hairline：hero 底边、页脚顶边、日志与花园列表的行线。
- 偏移式构图：ABOUT-TEASER 使用 L4（左空 2 + 6）。
- 三张 moment 比例分别为 4:5 / 3:2 / 1:1，互不相同；图注统一为「主体 · 地点 · 日期」。

图注位置：L5 三栏并置中统一置于图片下方，以避免竖图右置图注压缩 5 / 4 / 3 的列宽节奏（决策见 `docs/decisions.md`）。

空态：任一区块无数据时整块不渲染；全站为空时只渲染 HERO + ABOUT-TEASER + FOOTER，并在 hero 文字块下方加一行 `small`：`档案尚未开始 · 前往后台创建第一篇日志`。

## GALLERY

首屏高度：`min-height: 72dvh`。区块间距只使用 A = 96px。

| 序号 | 区块 | 构图 | 跨栏 | 间距档 | 首屏高度 |
|---|---|---|---|---|---|
| 1 | HERO | bleed 首图（EX-2，cover）+ 右侧文字与筛选 | 8 / 4 | A | 72dvh |
| 2 | FLOW | L7 非对称瀑布（EX-1，列宽 1 : 1.25 : 0.75） | 3 列 | A | — |

首屏右侧：`GALLERY` label、h1、`N PHOTOGRAPHS` 计数、日期区间、分类与日期筛选（文字标签行）。瀑布列间 32px、行间 48px；缩略图保持原始比例，hover 只做 `opacity 0.92 → 1`。灯箱按 16.5 的焦点顺序与键盘规则实现。

## 演示影像

Phase 2 的演示照片来自 Wikimedia Commons 的自由授权作品，已统一缩放与调色，逐条记录在 `docs/assets-license.md`。它们不是站长的个人照片；上线前必须替换。

## ABOUT

首屏高度：`min-height: 72dvh`。区块间距只用 A = 96px 与 B = 128px。

| 序号 | 区块 | 构图 | 跨栏 | 间距档 | 首屏高度 |
|---|---|---|---|---|---|
| 1 | HERO（肖像 + 自介 + 生活态度） | L3 | 7 / 5 | A | 72dvh |
| 2 | INTERESTS | L4（左空 2） | 空 2 + 6 | A | — |
| 3 | PREFERENCES | L8 | 3 / 9 | B | — |
| 4 | MOTIVATION | L4（左空 3） | 空 3 + 6 | B | — |
| 5 | CONTACT（有值才渲染） | L4 | 空 3 + 6 | A | — |

## JOURNAL — 列表

首屏标题区 240–280px，第一条在 1440×900 首屏内可见。间距档：A。

| 序号 | 区块 | 构图 | 跨栏 | 间距档 | 首屏高度 |
|---|---|---|---|---|---|
| 1 | PAGE HEADER（label + h1 + 说明） | 通栏 | 12 | — | 240–280px |
| 2 | FILTER + SEARCH | 通栏文字行 | 12 | — | — |
| 3 | JOURNAL ROWS | L6 | 12 | A | — |

## JOURNAL — 详情

| 序号 | 区块 | 构图 | 跨栏 | 间距档 | 首屏高度 |
|---|---|---|---|---|---|
| 1 | BREADCRUMB + TITLE + META | 标题 8 / 日期 4 | 8 / 4 | — | — |
| 2 | BODY | 6 栏，左空 3 | 空 3 + 6 | A | — |
| 3 | FIGURES | L9 | 空 2 + 8 + 右 2 | — | — |
| 4 | TAGS | 6 栏，左空 3 | 空 3 + 6 | — | — |
| 5 | RELATED JOURNAL（≤3） | 行式 | 12 | B | — |
| 6 | RELATED ARCHIVE | L8 | 3 / 9 | A | — |
| 7 | PREV / NEXT | 6 / 6 | 6 / 6 | A | — |

## COLLECTION — 分类列表

首屏标题区 240–280px，第一条在 1440×900 首屏内可见。分类与排序均以文字切换。

| 序号 | 区块 | 构图 | 跨栏 | 间距档 | 首屏高度 |
|---|---|---|---|---|---|
| 1 | PAGE HEADER | 通栏 | 12 | — | 240–280px |
| 2 | CATEGORY TABS + SEARCH | 通栏文字行 | 12 | — | — |
| 3 | SORT + COUNT | 通栏文字行 | 12 | — | — |
| 4 | COLLECTION ROWS（2:3 列表封面，EX-5） | L6 | 12 | A | — |

## COLLECTION — 详情

| 序号 | 区块 | 构图 | 跨栏 | 间距档 | 首屏高度 |
|---|---|---|---|---|---|
| 1 | COVER + INFO | 5 / 7 | 5 / 7 | — | — |
| 2 | PERSONAL NOTE | L9 | 空 2 + 8 + 右 2 | A | — |
| 3 | RELATED（日志 / 笔记，各 ≤3） | L8 | 3 / 9 | B | — |

## GARDEN — 索引

首屏高度 72dvh，至少显示 3 条笔记；左栏 ≥lg 粘性 `top: 96px`。

| 序号 | 区块 | 构图 | 跨栏 | 间距档 | 首屏高度 |
|---|---|---|---|---|---|
| 1 | HEADER（label + h1 + 计数 + 搜索/排序） | 通栏 | 12 | — | 72dvh |
| 2 | TOPICS + NOTE FLOW | 4 / 8 | 4 / 8 | A | — |

## GARDEN — 主题

| 序号 | 区块 | 构图 | 跨栏 | 间距档 | 首屏高度 |
|---|---|---|---|---|---|
| 1 | PAGE HEADER | 通栏 | 12 | — | 240–280px |
| 2 | TOPIC ROWS | L8 | 3 / 9 | A | — |

## GARDEN — 详情

| 序号 | 区块 | 构图 | 跨栏 | 间距档 | 首屏高度 |
|---|---|---|---|---|---|
| 1 | BREADCRUMB + TITLE + 状态 | 标题 8 / 元信息 4 | 8 / 4 | — | — |
| 2 | BODY + BACKLINKS | L4（空 3 + 6）+ 右侧 3 栏 | 空 3 + 6 + 3 | A | — |
