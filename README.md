# Personal Archive

私人生活档案网站。Japanese Editorial × Cinematic Personal Archive。
全站内容登录后可见，只有 OWNER / MEMBER 两种角色；开放注册、人工审核、只读。

## 技术栈

- Next.js 16.5.1（App Router、Turbopack、`proxy.ts`）
- React 19.3.1 / TypeScript 5.9（strict）
- Tailwind CSS 4.3.5（CSS-first，`@theme` token）
- Supabase（Auth / PostgreSQL / Storage / RLS）
- Motion / Playwright / Vitest / Lighthouse
- Vercel（Node runtime，部署目标）

## 快速开始

```powershell
npm install
npm run dev
```

打开 <http://localhost:3000>。Phase 1–2 的栏目页数据来自 `fixtures/`；配置 Supabase 后认证、RLS、媒体与后台功能启用。

```powershell
npm run build          # 生产构建（含类型检查）
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm test               # 字体、文案约束与 RLS 用例（RLS 需测试项目环境变量）
npm run check          # F4 字面量 + F5 反 AI-slop 扫描
npm run visual:check   # Playwright 六档断点、焦点、移动菜单与 reduced-motion
npm run fonts:build    # 重新生成中文字体子集
npm run owner:init     # 一次性创建 OWNER（需环境变量）
npm run backup:db      # 每日数据库逻辑备份
npm run backup:media   # 媒体对象同步到备份桶
```

## 目录

```text
app/(site)/          六大栏目前台（HOME / ABOUT / JOURNAL / GALLERY / COLLECTION / GARDEN）
app/(auth)/          LOGIN / REGISTER / FORGOT / RESET / PENDING / REJECTED / SUSPENDED
app/(admin)/admin/   后台八个模块
app/media/[id]/      唯一私有媒体出口
components/          primitives / sections / auth / admin / overlays
design/              tokens.css / tokens.md / 自托管字体与授权
fixtures/            Phase 1–2 示例数据
lib/                 字体、会话、内容类型、Supabase 客户端
scripts/             字体、媒体处理、OWNER 初始化、备份、视觉检查
supabase/migrations/ 表结构、RLS、Auth Hook、Storage 策略
tests/               字体/文案单测、RLS 用例、视觉检查
docs/                IA、决策、QA、备份、恢复、视觉验收、素材授权
```

## 当前状态

六个阶段的代码已建立，构建与静态检查通过。真实 Supabase 项目已接入：6 个迁移已应用、OWNER 与 RLS 测试账户已创建、数据库备份与 `public` schema 恢复演练已验证。Custom Access Token Hook 尚待启用，因此以下内容**仍未经过真实环境验证**：RLS 12 条用例、注册/审核/登录/退出全流程、私有媒体读取、后台写操作。不得将本地静态页面验证视为安全验收。

### 已完成并可本地验证

- 设计 token、排版基元、自托管字体与 4 片中文子集（第 0 片为 HOME 首屏用字，首屏 3 个字体文件，单片 ≤120KB）。
- 前台六栏目、详情/列表、灯箱、筛选与搜索（fixtures 驱动）。
- 认证页与 `proxy.ts` 门禁；未配置 Supabase 时表单显示明确配置错误，不伪造登录。
- 后台框架与八个模块；未配置 Supabase 时以空态呈现，写操作服务端校验 OWNER。
- 真实 Supabase 接入（ap-northeast-2，Session Pooler）：6 个迁移、OWNER、PENDING / ACTIVE / SUSPENDED 测试账户、私有桶策略。
- `/media/[id]`：会话/claims 校验、variant/format 白名单、ETag、私有桶流转发。
- 备份脚本已验证（加密上传 + sha256）；`public` schema 恢复演练见 `docs/restore-test.md`。
- Lighthouse：desktop 100/100；mobile Performance 93、Accessibility 100（字体分片改造前测值；D-013 后首屏字体文件 6 → 3）。
- Playwright 视觉检查：320–1920 无横向溢出、首屏字体请求 ≤4、焦点环可见、移动菜单 Esc 关闭、reduced-motion 位移归零。

### 上线前必须完成

1. 配置 Vercel 环境变量（见 `.env.example`）；本地 `.env.local` 与 Supabase 迁移已完成。
2. 在 Supabase Dashboard 启用 Custom Access Token Hook 指向 `public.custom_access_token_hook`（当前待办）。
3. OWNER 已创建；确认部署环境不保留 `INIT_OWNER_*`。
4. 启用 Hook 后用真实测试账户跑 `tests/rls.spec.ts` 的 12 条用例，并手动走通注册 → 验证 → 审核 → 登录 → 浏览 → 灯箱 → 退出。
5. 替换演示照片为站长本人素材，登记 `docs/assets-license.md`。
6. 备份与 `public` schema 恢复已完成；发布前用第二个 Supabase 项目做一次完整项目恢复。

## 重要约定

- 视觉数值只来自 `design/tokens.css`；组件不得写字面量颜色、字号、间距、圆角、阴影。
- 演示影像来自 Wikimedia Commons 自由授权作品，仅用于占位；上线前替换。
- 全站 `noindex`，`robots.txt` 为 `Disallow: /`，不生成 sitemap。
- 本项目使用 **npm**（环境未提供 pnpm）。文档中的 pnpm 命令等价替换为 npm 即可。

## 文档

- [设计 token](design/tokens.md)
- [信息架构](docs/ia.md)
- [决策记录](docs/decisions.md)
- [QA 记录](docs/qa.md)
- [备份与恢复](docs/backup.md)
- [视觉验收](docs/visual-qa.md)
- [素材授权](docs/assets-license.md)
