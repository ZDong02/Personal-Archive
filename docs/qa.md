# QA 记录

## 审计修复（2026-12-12 第二轮）

评审清单 8 项全部处理：

| 项 | 修复 | 验证 |
|---|---|---|
| #1 前台只读 fixtures | `lib/content/data.ts` 数据层：JOURNAL / COLLECTION / GARDEN / GALLERY / HOME 全量 DB 驱动；可见性交给 RLS（OWNER 全部、ACTIVE 仅 published）；fixtures 仅未配置时降级；查询失败返回空态不回演示数据；站点名接入页头/页脚/全站 metadata；ABOUT 主体静态、intro 读 site_settings | 生产构建冒烟（真实 Supabase）：service role 写入测试文章后，OWNER 登录 /journal 可见 published 与 draft，详情 200 且 markdown 标题/列表渲染；匿名 307→/login；GALLERY 按 media 行计数（1 PHOTOGRAPHS）；COLLECTION/GARDEN 无数据时显示空态；HOME 显示 DB 日志条目与站名；测试数据已清理 |
| #2 重置链接 Host 投毒 | `forgotPasswordAction` 改用固定 `SITE_URL`（未配置时省略 redirectTo，回落平台 Site URL），删除 `siteOrigin()` | typecheck；`.env.example` 增 SITE_URL |
| #3 审核 auth 更新失败被忽略 | 四个审核操作先读原 profile，`updateUserById` 失败时回滚 profiles 字段并报错 | typecheck |
| #4 published_at 每次保存被重置 | 仅新建发布或 draft→published 取 now，已发布编辑保留原值 | typecheck |
| #5 审计双写且一半记为「系统」 | 迁移 `20261212000700` 删除 `profiles_audit_status_change` 触发器与函数；保留 action 级 `audit()`（actor 来自 claims） | 已用 psql（Session Pooler）应用到真实项目并验证 trigger/function 计数为 0；CLI 迁移历史表为空，未用 db push（会重放全部迁移而失败） |
| #6 上传孤儿文件 | 上一轮已完成（uploadedPaths catch 清理） | 代码核对 |
| #7 注册无限流 | `signUpAction`：IP 级内存窗口（3 次/小时）+ 全局配额（近 10 分钟 ≥20 拒绝） | 单测 3 例；真实路径由 server action 执行 |
| #8 RLS 用例默认跳过 | `npm test` 只跑单测（23 passed，无 skip 项）；`npm run test:rls` 缺配置即退出码 1，作为 CI 必跑门槛 | vitest 配置拆分后 `npm test` 不再包含 rls.spec.ts |

新增：极简 markdown 块渲染（编辑器承诺子集：标题/段落/列表/引用/代码/链接；`tests/markdown.test.ts` 7 例）；/media 图片全部 unoptimized（Next 图片优化器无会话会被 302 打断）；首屏字表新增 20 字（来自新文件注释），字体子集已重生成并同步 `lib/fonts.ts`（fonts.test.ts 校验一致，单片最大 85.8 KiB ≤120KB）。

未做（记录）：注册限流在 serverless 多实例下是尽力而为；GALLERY 分类、GARDEN 笔记图片、日志→花园关联在 schema 中无字段，DB 模式缺席（D-019）；收藏/花园后台编辑器仍为只读列表。

## 审计修复（2026-12-12）

全项目复查（lint / typecheck / vitest / F4F5 复跑通过）后修复：

- `backup:media` 只遍历桶根层、跳过目录占位，对按 `{mediaId}/文件` 分层的真实布局恒为 0 复制且静默成功（2026-12-11 的验证对象放在根层，未覆盖真实布局）；改为逐目录下钻，并以真实探针对象验证复制与幂等（见下方验证）。
- `next` 重定向白名单补上 `/\` 绕过（浏览器把 `\` 当 `/`，会被解析为协议相对地址）；三处校验收口到 `lib/auth/safe-next.ts`。
- proxy 未配置 Supabase 时：开发环境维持放行，生产环境整站 503（D-018）；已用无环境变量的生产构建验证。
- 上传 action 中途失败时回收已写入存储的对象，避免孤儿文件；`process-media.ts` 补齐 EXIF 宽高互换；文章保存补 `/journal/[slug]` 失效。
- 删除根目录 4 个探针残留（含明文密码文件 `.tmp-probe-password.txt`），`.gitignore` 增加 `.tmp-*`。

## 总体验证（2026-12-11）

| 命令 | 真实结果 |
|---|---|
| `npm run build` | ✓ 编译成功；前台 6 栏目 + 认证 7 页 + 后台 10 路由 + `/media/[id]` 全部存在；admin 与权限相关路由为动态渲染 |
| `npm run lint` | ✓ 0 errors / 0 warnings |
| `npm run typecheck` | ✓ 0 errors |
| `npm test` | ✓ 13 passed；RLS 12 条用例需 `.env.test.local`，未配置时 skip（未误报通过） |
| `npm run test:rls` | ✓ 12 passed（真实 Supabase；Hook 已启用；用例自动清理文章与注册测试账户） |
| `npm run check` | ✓ F4/F5 clean: 0 hits |
| `npm run visual:check` | ✓ 已登录 OWNER 会话；六档无横向溢出；首屏字体请求 3 个（≤4）；1440 档 24 次 Tab 焦点环全部可见；移动菜单 Esc 关闭；reduced-motion 无位移 |
| Lighthouse desktop | Performance 100 / Accessibility 100 / CLS 0 |
| Lighthouse mobile | Performance 93 / Accessibility 100 / LCP 3.2s / CLS 0 / TBT 40ms |
| 路由冒烟 | 26 个前台/认证/后台路由返回 200；未知日志 slug 返回 404；`robots.txt` 为 `User-agent: * / Disallow: /` |

字体分片改造（D-013）后未重跑 Lighthouse；该改造只减少首屏字体请求与字节（6 → 3 个文件），不增加资源，上述 Lighthouse 数值仍是保守基线。

## 真实 Supabase 环境接入（2026-12-11）

- 项目 `iajphxoezjqaeqvxjqdb`（AWS ap-northeast-2）；直连仅 IPv6 且本机不可达，使用 Session Pooler `aws-0-ap-northeast-2.pooler.supabase.com:5432`。
- 6 个迁移全部应用成功；16 张业务表、2 个私有桶、58 条策略就绪。
- OWNER `owner@example.com` 创建成功；PENDING / ACTIVE / SUSPENDED 三个 RLS 测试账户创建并验证可登录。
- `npm run backup:db` 成功：55,262 bytes，sha256 `3eedb05b…a4d193`，上传至 `backups/db/2026/`。
- `npm run backup:media` 用临时对象验证：首次复制 1、二次复制 0、备份内容一致，随后清理；私有桶公开 URL 返回 400。
- 恢复演练：将备份中的 `public` schema 恢复到本机独立 PostgreSQL 17.12，行数、RLS 与策略数量与源库一致；详见 `docs/restore-test.md`。
- Custom Access Token Hook 已启用；四个测试账户的 JWT claims 正确（OWNER/ACTIVE/PENDING/SUSPENDED）。
- `npm run test:rls`：12/12 通过。第 7/8 条按「服务角色读取落库结果」验证提权未生效；第 9 条使用 Admin API 创建用户（与注册 action 同一路径）验证 `handle_new_user` 忽略 `role=OWNER`；`beforeAll` 用服务角色重置四个测试账户并只清理 `rls-%` slug 的文章（不触碰站长内容），`afterAll` 自动清理测试文章与账户。
- 注册与人工流程已验证：注册 action 改用 Admin API 创建已确认账户并自动登录到 `/pending`（不发送邮件）→ OWNER 在 `/admin/users` 批准 → 重新登录进入首页 → GALLERY 灯箱打开/关闭 → 页头 `SIGN OUT` 退出；重复注册提示「该邮箱已注册」。期间修复了 Server Action 首次跳转不经 proxy 导致 PENDING 用户短暂看到首页的问题（D-015）。
- 项目级邮箱确认已关闭：通过 CLI 最小配置 `config push` 设置 `auth.email.enable_confirmations=false`；`/auth/v1/settings` 返回 `mailer_autoconfirm: true`，公共 signUp 直接返回 session 且不发邮件。完整 `config.jsonc` 不直接推送，避免覆盖 Site URL 等无关设置。
- 私有媒体：ACTIVE 请求 `/media/<id>?variant=480&format=avif` 返回 200 `image/avif`（23,688 bytes）且 ETag/304 生效；匿名返回 302 到 `/login`；PENDING 返回 404；测试对象已清理。
- 后台：OWNER 访问 `/admin` 返回 200；用户批准、设置保存、文章创建/编辑/删除、媒体上传全部验证，审计日志均落库。媒体上传生成 480/960/1440 变体（7 个对象），`/media` 返回 200；期间修复了上传成功 `redirect()` 被 catch 误报为 `NEXT_REDIRECT` 的 bug。
- 整库恢复：完整 dump 恢复到同一 Supabase 实例的独立数据库 `restore_full`；public/auth/storage 数据全部一致（含 4 auth.users、2 桶、1 对象）。平台内部 `vault.secrets` 因权限跳过，`realtime` 函数属性做了移除；详见 `docs/restore-test.md` 与 D-016。
- **未完成**：找回密码邮件的真实投递（需自定义 SMTP；注册不再依赖邮件）；第二个 Supabase 项目的平台级整库恢复；Vercel 部署与生产环境变量。

## Phase 1 — 工程基线与设计系统

交付：`design/tokens.css`、`app/globals.css`、`lib/fonts.ts`、14 个 primitives、HOME 六区块、自托管字体与授权、`docs/ia.md` 初版。
验证：F4/F5 为空；首页六档断点无溢出；Lighthouse a11y 100。

## Phase 2 — 前台六栏目

交付：ABOUT / JOURNAL 列表与详情 / GALLERY 瀑布与灯箱 / COLLECTION 分类与详情 / GARDEN 索引、主题与详情；`docs/ia.md` 全量区块顺序表；10 张已登记授权的演示照片。
审查修复：JOURNAL 标签筛选与筛选空态、标题层级、面包屑 `aria-current`、触摸目标、搜索框 240px、GALLERY 列宽比、灯箱焦点与返回、COLLECTION 详情不裁切封面、GARDEN 768 双栏与搜索参数保留。
验证：全部路由合并构建通过；搜索/筛选/排序在 fixtures 数据上可用；未知 slug/category/note 返回 404。

## Phase 3 — 认证

交付：`app/(auth)/**` 七页、`lib/supabase/{client,server,admin}.ts`、`lib/auth/{session,actions}.ts`、`proxy.ts`、`app/auth/callback/route.ts`。
实现：邮箱+≥12位密码；注册写入 MEMBER/PENDING；邮箱验证由 `auth.users.email_confirmed_at` 判定；登录/注册/找回/重置表单含字段级错误、8 秒慢网络提示、无 spinner；状态页三页不显示导航与内容预览。
已验证：会话刷新与状态重定向（登录 action 按 claims 直达状态页）；注册已改为 Admin API 创建已确认账户，不发送邮件；未验证：找回密码邮件与回调（需自定义 SMTP）。

## Phase 4 — 数据库与安全

交付：6 个迁移文件（表结构/索引/触发器、业务表 RLS、Auth Hook、Storage、种子、`backup_runs.meta`）、`/media/[id]`、`scripts/init-owner.ts`、`tests/rls.spec.ts`。
实现要点：JWT claims `user_role` / `app_status` 不覆盖 PostgREST 的 `role`；策略不查 profiles 表避免递归；写操作仅 OWNER；私有桶不经签名 URL；媒体路由校验 id/variant/format 并支持 ETag。
未验证：12 条 RLS 用例需要 4 个真实测试账户与测试项目；当前 skip 并在输出中明确说明。

## Phase 5 — 后台

交付：`app/(admin)/admin/**` 十个路由、`components/admin/*`、AdminInput / Textarea / ConfirmSubmit。
实现：DASHBOARD 六值数据条；用户审核/拒绝/暂停/恢复（服务端二次校验 + Admin API ban_duration + 审计）；内容列表与 Markdown 编辑器（删除需输入标题确认）；媒体紧凑网格与上传预处理（四档 AVIF/WebP、EXIF 剥离）；收藏与花园只读列表；站点设置；安全与备份状态五组只读列表。
已验证：真实会话下的用户批准写操作与审计落库；未验证：内容/媒体/设置模块的写操作。

## Phase 6 — 备份与部署

交付：`scripts/backup-db.ts`、`scripts/sync-media.ts`、`docs/backup.md`、`docs/restore-test.md`、`.env.example`。
状态：脚本与文档就绪；**尚未执行真实恢复演练**，不得声称备份可恢复。

## 已知风险（≤3 条）

1. **真实 Supabase 核心流程已通过，但仍有未验证项**：真实邮件发送/验证（需自定义 SMTP）、后台内容/媒体/设置写操作、完整项目恢复。不得把本次测试项目的验证直接视为生产安全验收。
2. **演示影像与完整恢复演练**：照片不是站长本人素材；本次恢复演练仅覆盖 `public` schema，完整 Supabase 项目恢复仍须在发布前用第二个项目演练。
3. ~~**首屏字体文件数仍为 6**~~ **已解决（D-013，2026-12-11）**：第 0 片改为 HOME 首屏用字，首屏实测 3 个字体文件（2 西文 + 1 黑体片），单片最大 84,112 字节；`npm run visual:check` 已加 ≤4 断言。
