# Token Changelog

## v2.0.0 — 2026-12-11

- 从项目总提示词 v2 附录 A 初始化全部 token：9 个颜色、2 个字体族、10 档字号、间距基准、5 个断点、2 档圆角、1 个阴影、5 个层级、5 个动效值。
- 复算并确认文档 4.2 的对比度：ink 14.05/13.09、ink-muted 5.11/4.76、ink-subtle 3.35/3.12、rule-strong 3.35/3.12、accent 3.73/3.48、accent-text 4.98/4.63。
- 新增 Tailwind 主题级变量（非视觉 token，仅把默认 transition 指向 15.1 的时长与缓动）：
  - `--default-transition-duration: 200ms`
  - `--default-transition-timing-function: cubic-bezier(0.2, 0, 0, 1)`
- 字体家族的实际拼接在 `app/globals.css` 中通过 `next/font` 变量覆盖；未改变字体角色与字号。
- 未新增颜色、未新增间距档、未新增阴影或缓动。
