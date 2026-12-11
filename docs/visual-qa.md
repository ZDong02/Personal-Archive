# 视觉验收记录

## HOME — Phase 1（进行中）

适用检查项来自 22.2。当前仅完成部分自动化/实测项；未测项明确标为「待测」，不得视为通过。

| 断点 | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 | C11 | C12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 375 | ✓ | ✓（Lighthouse） | ✓（计算值） | ✓ | ✓（自动遍历） | 待测 | ✓（F4） | ✓（自动） | — | — | 待测 | ✓ |
| 768 | ✓ | — | ✓（计算值） | ✓ | — | 待测 | ✓（F4） | — | — | — | 待测 | 待测 |
| 1024 | ✓ | — | ✓（计算值） | ✓ | — | 待测 | ✓（F4） | — | — | ✓ | 待测 | ✓ |
| 1440 | ✓ | ✓（Lighthouse） | ✓（计算值） | ✓ | ✓（24 次 Tab） | 待测 | ✓（F4） | — | 待测 | ✓ | 待测 | ✓ |
| 1920 | ✓ | — | ✓（计算值） | ✓ | — | 待测 | ✓（F4） | — | — | — | 待测 | ✓ |

C2 由 Lighthouse CLS = 0 覆盖首屏；逐屏滚动仍待人工复核。C8 由 Playwright 在 reduce 环境下验证位移为 0。

### 已实测

- C1：320 / 375 / 768 / 1024 / 1440 / 1920 六档均满足 `scrollWidth <= innerWidth`。
- C2：Lighthouse mobile / desktop CLS = 0。
- C3：Computed `font-family` 为西文在前、中文分片在后；接入 Supabase 后首屏只加载 `notoSansSc0`（D-013：2 西文 + 1 黑体片 = 3 个字体文件），其余分片按 `unicode-range` 按需加载。笔画截图的肉眼核对待补。
- C4：9 个颜色 token 的对比度按 WCAG 2.2 公式复算，与 4.2 表一致。
- C5：Playwright 在 1440 档连按 24 次 Tab，全部可聚焦元素 outlineStyle 非 none、outlineWidth 非 0；移动菜单 Esc 关闭。
- C7：`npm run check` 的 F4 规则 0 命中；DevTools 逐项读数待补。
- C8：reduced-motion 环境下 `transition-duration: 0.12s`、property 仅颜色/透明度，位移元素 0。
- C10：F5 规则 0 命中。
- C12：`.prose-editorial` 与 `.measure` 均使用 `--measure: 34em`；18px 正文计算宽度上限 612px。
- 2026-12-11 复测：`visual-check` 在存在 OWNER 凭据时先登录并复用 storageState，检查真实首页；320–1920 六档无溢出、首屏字体请求 3 个（≤4）、24 次 Tab 焦点环通过、移动菜单 Esc 关闭、reduced-motion 位移 0。

### 截图

存放于 `docs/screenshots/`：`home-320.png`、`home-375.png`（全页）、`home-768.png`、`home-1024.png`、`home-1440.png`（全页）、`home-1920.png`、`home-menu-375.png`。

### 判定

Phase 1 出口条件已满足：Lighthouse Accessibility = 100、`npm run build` 通过、F4 为空。矩阵中的 C6（图注量距）与 C11（栅格参考线）仍需人工截图复核，作为 Phase 2 页面提交时的固定动作。
