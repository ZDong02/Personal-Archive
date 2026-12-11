# 归档脚本

以下脚本为生成 Phase 1–2 演示照片时的一次性临时脚本，保留仅作历史参考，不参与构建、测试或日常脚本：

- `tmp-photos.mjs`：检索 Wikimedia Commons 的 CC0 / Public Domain 候选照片并生成 contact sheet。
- `tmp-process-photos.mjs`：下载原图、统一调色并输出 `public/demo/photos`。
- `tmp-process-thumbs.mjs`：用候选缩略图补齐演示照片。

演示照片本身已在 `public/demo/photos/`，授权与来源登记在 `docs/assets-license.md`；上线前替换为站长素材。
