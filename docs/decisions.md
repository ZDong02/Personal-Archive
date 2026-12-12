# 决策记录

日期均为 2026-12-11。文档与代码冲突时以总提示词 v2 为准；本文记录实现中必须落地的取舍。

## D-001 包管理器使用 npm

环境未安装 pnpm（`corepack enable` 因权限失败），项目使用 npm 12。文档中的 `pnpm build / pnpm lint / pnpm test` 等价为 `npm run build / npm run lint / npm test`。不改变任何工程约束。

## D-002 不启用 cacheComponents

Next.js 16.5 模板默认开启 `cacheComponents: true`（PPR）。本项目所有内容页依赖会话与 RLS，Phase 3 起为动态渲染；为避免在权限落地前引入 Suspense 边界与缓存语义分叉，Phase 1 关闭该选项。Phase 3 若启用，必须逐页补齐 Suspense 并重新跑视觉与权限验收。

## D-003 中文字体子集采用站点用字优先 + 1200 常用字

按 3500 常用字的 4 片实测为 124–174KB，超过 4.3.2 的「单片 ≤120KB」硬上限。折中为：

- 思源黑体 400：站点用字 + 1200 常用字，4 片，37.2 / 42.3 / 48.5 / 48.1 KiB。
- 思源宋体 500：站点用字 + 1200 常用字，4 片，48.0 / 54.3 / 61.8 / 62.1 KiB。

站点全部文案用字从 `design/fonts/src/site-chars.txt` 注入子集，保证界面字形命中；站点外的新增常用字由频率表补足。生僻字回退 `PingFang SC` / `Microsoft YaHei` / `Songti SC` / `SimSun`。覆盖字量已记录在 `design/tokens.md`，变更需走 21 章流程。

## D-004 首屏字体文件数的解释与现状（已由 D-013 解决）

16.1 同时要求「单个字体分片 ≤120KB」与「首屏字体文件数 ≤4」。在 4 片中文 + 西文必须自托管的前提下，两者无法同时满足：HOME 首屏实际下载 2 个西文字体 + 4 个中文分片 = 6 个文件（站点用字优化后中文共约 307KB，西文 168KB；优化前中文约 386KB）。

采取的缓解：中文字片 `preload: false`，由 unicode-range 按需下载；两个西文字体预载；`display: swap` 保证 LCP 文本不被字体阻塞。此项作为已知风险记录在 `docs/qa.md`，在 Phase 6 性能验收时用真实字段数据复核；若仍不达标，优先合并分片或进一步缩减字表。

## D-005 演示影像：纸面占位板 + 已登记的 Commons 照片

Phase 1 不引入第三方图片，`Figure` 渲染 `paper-alt` 纸面块并按原始比例预留空间。Phase 2 为验证真实图片下的构图、图注与灯箱，引入 10 张 Wikimedia Commons 的自由授权照片（CC0 / CC BY / CC BY-SA），统一缩放至最长边 2000px、轻微降饱和提亮、剥离元数据，逐条登记在 `docs/assets-license.md`。

这些照片**不是站长的个人照片**，上线前必须替换；页脚保留一行演示影像署名。没有照片的槽位（例如 ABOUT 肖像）继续使用纸面占位板，不伪造人物。黑白照片 `kamo-dusk` 仅用于《海景》摄影集的封面，不放入彩色画廊，避免破坏占位素材的同风格要求。

## D-006 FEATURED COLLECTION 封面宽度的处理

HOME 第 5 区块保持 L2 的 5 / 7 跨栏与 2:3 封面比例。若封面撑满 7 栏，在 1440 视口下高度约 1110px，单张封面占满一屏。实现为在 7 栏区域内右对齐、宽度 2/3（约 493px），保留负空间与海报感；不改变 L2 的栅格声明。

## D-007 L5 竖图图注置于下方

4.7.4 规定竖图 ≥lg 图注右置（最大 20em）。在 L5 的 5 / 4 / 3 三栏并置中，右置图注会把 5 栏内的图片压缩到约 190px，破坏构图与可读性。按 3.1「视觉与信息架构冲突先改构图」与构图规则优先，L5 的三张图统一图注在下；文章正文中的竖图仍按 4.7.4 右置。Phase 2 实现 JOURNAL 详情时执行右置规则。

## D-008 移动端菜单使用原生 `<dialog>`

全屏菜单采用 `showModal()` 的原生 dialog：内置焦点陷阱、Esc 关闭与返回焦点，避免重复实现 16.5 的覆盖层逻辑。滚动锁定通过 `documentElement.style.overflow` 实现；关闭后恢复。

## D-009 全站 noindex

按 17 章，`robots.txt` 只含 `Disallow: /`，页面 metadata 与响应头均为 `noindex`，认证页额外 `noarchive`。不生成 sitemap，不配置 Open Graph 图。

## D-010 视觉检查脚本跨平台实现

附录 C 的 grep 命令在 Git Bash 可用；为保证 Windows/CI 一致，F4/F5 实现为 `scripts/check-discipline.mjs`，规则与文档一一对应，并额外覆盖任意 `z-index`。`npm run check` 输出为空才通过。

## D-011 画廊三档布局使用 CSS 显隐而非 JS 重排

L7 需要 1 / 2 / 3 列三套分配。若用 `matchMedia` 在挂载后切换列数，首屏会产生明显 CLS。实现为三套列分配同时存在于 DOM，用 `hidden md:grid lg:grid` 等断点类切换；同一时刻只有一套可见并进入无障碍树，隐藏套的 lazy 图片不会下载。代价是 DOM 中照片节点 ×3，可接受。

## D-012 灯箱使用原生 `<dialog>` 与 paper 焦点环

灯箱以 `showModal()` 获得原生焦点陷阱与背景惰性；焦点顺序按 DOM 排列为 关闭 → 上一张 → 下一张 → 信息。Esc 由原生行为与显式处理共同关闭，关闭后焦点回到触发缩略图；方向键/Home/End 与 48px 滑动阈值另实现。在 ink 底上，全局 `accent-text` 焦点环对比不足 3:1，故灯箱内以 `.lightbox :focus-visible { outline-color: paper }` 覆盖，保持 2px 环与可见性。

## D-013 首屏字体改为 HOME 用字独立分片（解决 D-004 冲突）

D-004 记录的 6 文件冲突已解决，16.1 的两条硬约束现在同时满足：

- 第 0 片按 HOME 渲染用字生成：从 `fixtures/demo-home.json`、HOME 组件树、共享基元与布局文案提取汉字（脚本生成 `design/fonts/first-screen-chars.txt`，461 字）；其余字表按码位三等分。
- 每片 `unicode-range` 取该片在全局码位序列中的连续段，各片区间互不重叠；首屏文字只命中第 0 片，不再像旧的连续区块方案那样触发 4 个中文字片。
- 实测：黑体 0–3 片 64.0 / 32.0 / 39.0 / 43.0 KiB，宋体 82.1 / 42.0 / 49.7 / 54.9 KiB，全部 ≤120KB。HOME 实测下载 3 个字体文件（Inter、Source Serif 4、noto-sans-sc-0）；宋体中文字片在 HOME 没有中文 display 文案，因此不下载，上限 4 的余量保留给未来首屏增加中文标题。
- 验证：`tests/fonts.test.ts` 新增「首屏用字全部命中第 0 片且各片区间不重叠」；`npm run visual:check` 新增首屏字体请求数 ≤4 的断言；渲染后的 HOME HTML 用字（274 个汉字 + 标点）与首屏字表逐字核对无缺失。
- 维护：HOME 文案变更后重跑 `npm run fonts:build` 并同步 `lib/fonts.ts` 的 8 个 range 字面量；若首屏片超过 120KB，脚本会直接失败。

## D-014 Supabase 连接与恢复演练方式（2026-12-11）

- 直连 `db.<ref>.supabase.co` 只有 IPv6 记录，本机网络无 IPv6 路由；改用首尔区域 Session Pooler `aws-0-ap-northeast-2.pooler.supabase.com:5432` 作为 `BACKUP_DATABASE_URL`。事务池化（6543）不支持 `pg_dump`。
- `pg_dump --no-owner --no-privileges` 生成全库逻辑备份；`backup_runs` 新增 `meta jsonb` 保存 sha256（迁移 `20261211000600_backup_runs_meta.sql`）。
- 只有一个 Supabase 项目，恢复演练不覆盖线上：将备份中的 `public` schema 恢复到本机独立 PostgreSQL 17 临时实例，`auth.users` 以 ID 存根满足外键；`auth` / `storage` / `realtime` 内部 schema 不在本次范围。完整项目恢复仍须在发布前用第二个项目演练。
- 公共客户端 key 优先读取 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`，保留 `NEXT_PUBLIC_SUPABASE_ANON_KEY` 兼容旧项目。

## D-015 登录状态直达、前台退出入口与媒体路由边界（2026-12-11）

真实环境验证发现并修复三处边界：

- Server Action 的 `redirect` 首次跳转不经过 proxy 的 cookie 刷新，PENDING 用户登录后会短暂看到首页。`signInAction` 登录后读取 `getClaims()`，按 `app_status` 直接重定向到 `/pending` / `/rejected` / `/suspended`；proxy 仍是后续导航的兜底。
- 前台页头对已登录用户仍显示 SIGN IN，MEMBER 无退出入口。页头改为浏览器端读取 claims：已登录显示 SIGN OUT（OWNER 另有 ADMIN），移动菜单同步；未配置 Supabase 时保持 SIGN IN，不改变现有静态渲染。
- `/media/[id]` 从 proxy matcher 排除：该路由自行校验会话、claims 与参数顺序，匿名由路由返回 302，非法 variant 返回 400；避免 proxy 抢先重定向导致测试与 API 语义不一致。
- `visual-check` 在存在 OWNER 凭据时先登录并复用 storageState，确保接入 Supabase 后仍检查真实首页；`npm run test:rls` 运行器与用例 `afterAll` 负责真实环境验证及数据清理。

## D-016 单项目实例内的整库恢复边界（2026-12-11）

- 同一 Supabase 实例允许 `CREATE DATABASE`；完整 dump 已恢复到独立数据库 `restore_full`。
- 直接恢复在 `realtime.list_changes_sync` 的 `SET log_min_messages TO 'fatal'` 处失败（postgres 非超级用户）；移除该平台属性后继续。
- `vault.secrets` 数据 COPY 报 `permission denied`；平台内部 schema 无法以 postgres 身份完整恢复。public / auth / storage 的应用数据恢复并校验一致。
- 发布前仍需第二个 Supabase 项目做平台级整库恢复；单实例独立库只作为应用数据恢复演练。

## D-017 注册取消邮箱验证，改为服务端创建已确认账户（2026-12-11）

项目要求「取消邮箱登录，使用账号密码登录」。Supabase 公共 signUp 在开启邮箱确认时会发送确认邮件并受内置邮件限流；测试项目中 Dashboard 开关未生效（`/auth/v1/settings` 仍返回 `mailer_autoconfirm: false`）。因此：

- `signUpAction` 改用 Service Role 的 `auth.admin.createUser({ email, password, email_confirm: true })`，创建即确认，不发送任何邮件；随后自动登录并进入 `/pending`。
- 站长审核仍是访问内容的唯一门槛；应用的公共注册接口不再使用 Supabase signUp。安全代价：绕过 Supabase 的邮箱验证与内置注册限流，必须保留人工审核。
- 找回密码 / 邮箱变更仍依赖 Supabase Auth 邮件；未配置 SMTP 时自助重置不可用。
- RLS 测试第 9 条与注册 action 使用同一 Admin API 路径，验证 `handle_new_user` 忽略 `role=OWNER`。
- `supabase/config.jsonc` 仍保留 `enable_confirmations: false`，作为未来使用公共 signUp 时的配置；当前应用不依赖它。

补充（同日）：通过 Supabase CLI 登录并 `link` 后，使用**最小配置**（只声明 `auth.email.enable_confirmations=false`）执行 `config push`，项目级邮箱确认已关闭；`/auth/v1/settings` 返回 `mailer_autoconfirm: true`，公共 signUp 直接返回 session 且不发邮件。
注意：不要用完整的 `supabase/config.jsonc` 直接 `config push`——它声明了本地默认的 site_url、OTP 长度、MFA、pooler 等值，会覆盖远端无关设置；定向变更应使用最小配置或 Dashboard。

## D-018 生产环境未配置 Supabase 时整站 503（2026-12-12）

- proxy 原先对「未配置」一律放行，是 Phase 1–2 的开发降级；部署漏配环境变量时会静默变成全公开站点且无任何报错，与「上线前必须完成环境变量配置」的约定不符。
- 改为：`NODE_ENV === "production"` 且 `getSupabaseConfig()` 为空时，proxy 对所有受匹配路径返回 503；开发环境维持 fixtures 放行。`robots.txt` / `icon.svg` / `media/` 不经过 proxy，行为不变。
- `next start` 会加载 `.env.local`，本地生产端口不受影响；上线清单第 1 条（配置 Vercel 环境变量）从此有硬性护栏，漏配时以 503 暴露而不是静默降级。

## D-019 前台数据层与审计/限流修复（2026-12-12）

- 前台数据层 `lib/content/data.ts`：JOURNAL / COLLECTION / GARDEN / GALLERY / HOME 全量 Supabase 驱动；未配置 → fixtures（Phase 1–2 行为不变）；已配置但查询失败 → 空结构（如实空态），不回退演示数据。可见性完全交给 RLS：OWNER 见全部（含草稿），ACTIVE 仅 published；loaders 不重复判角色。
- 范围边界：ABOUT 无内容表，主体保持静态文案、仅 intro 读 site_settings；GALLERY 的 media 表无分类字段（DB 模式只保留日期筛选）；GARDEN 笔记无图片关联表（images 为空）；日志→花园关联无表（详情只显示关联收藏）。收藏/花园后台仍为只读列表，DB 模式下这两区在无数据时显示空态。
- 站点名（`site_settings.site_name`）接入页头、页脚与全站 metadata 标题模板；hero 图读 `site_settings.hero_media_id`；HOME moments 取最新 3 条 media。
- 内容图片走 `/media/[id]` 私有出口，全部以 `unoptimized` 渲染：Next 图片优化器无用户会话，对私有路由会被 302 打断。`mediaImage` 按 variants 就近选 ≤ 目标宽度的最大 AVIF 变体，无变体时回落 orig。
- markdown：新增极简块解析（标题/段落/列表/引用/代码围栏/链接，链接仅允许 http(s)/相对/#/mailto），fixtures 与 DB 文本共用同一渲染路径；不引入第三方依赖。
- 审计去重采用「删触发器、保留 action 级审计」而非评审建议的反向方案：action 级 actor 来自会话 claims 且 action 名细分；触发器在 service role 下 `auth.uid()` 为 null（「系统」记录的根源），若要让它拿到 actor 需引入 RPC 传参，过重。迁移 `20261212000700` 已应用到真实项目。
- 密码重置回调只信 `SITE_URL` 环境变量；未配置时省略 redirectTo（Supabase 回落控制台 Site URL），绝不使用请求头。
- 注册限流：IP 级进程内滑动窗口（3 次/小时）+ 全局 DB 配额（近 10 分钟新增 profile ≥20 拒绝）。serverless 多实例下内存窗口是尽力而为的第一道闸。
- 测试拆分：`npm test` 只跑无外部依赖的单测（字体/文案/markdown/限流）；`tests/rls.spec.ts` 由 `npm run test:rls` 单独执行，缺 `.env.test.local` 即退出码 1（CI 必跑门槛）。
- 首屏字表扫描收窄：`lib/content` 只取 types/constants（数据层与 markdown 解析不含固定 UI 文案）；本轮因新文件注释新增 20 个汉字，子集已重生成（单片最大 85.8 KiB ≤120KB）并同步 `lib/fonts.ts`。
