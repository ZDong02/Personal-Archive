# 网站账号与注意事项

> 更新日期:2026-12-12。本文档汇总 Personal Archive 全部账号、凭据的**名称、位置与用途**,以及使用中的注意事项。
> **约定:本文档不记录任何密钥/密码明文**——所有值只指向其存放文件与环境变量名,需要值时到对应文件查看,不要复制进聊天、截图或文档。

---

## 一、账号总览

网站账号体系只有 **OWNER / MEMBER** 两种角色,账户状态有 **PENDING(待审核)/ ACTIVE(正常)/ SUSPENDED(暂停)/ REJECTED(已拒绝)** 四种。

| 账号 | 角色/状态 | 用途 | 凭据位置 |
|---|---|---|---|
| OWNER 站长账号(`owner@example.com`,用户名 `owner`) | OWNER / ACTIVE | 全站唯一管理员:登录前台、访问 `/admin` 后台(会员审核、内容/媒体/设置管理、安全与备份页)、批准/拒绝/暂停/恢复会员 | 邮箱与密码在 `.env.local` 的 `INIT_OWNER_EMAIL` / `INIT_OWNER_PASSWORD` |
| MEMBER 注册用户 | MEMBER,注册即 PENDING | 自助注册的阅读者;OWNER 批准(ACTIVE)后可读全站内容;对全部数据无写权限 | 无固定凭据(用户自己注册) |
| RLS 测试账户 ×4 | 见下表 | `npm run test:rls` 的 12 条行级安全用例 | `.env.test.local` 的 `RLS_*_EMAIL` / `RLS_*_PASSWORD` |
| RLS 动态注册账户 `rls-signup-<时间戳>@example.com` | MEMBER / PENDING | 测试用例 9 专用,验证注册无法提权为 OWNER;测试后自动删除 | 动态生成,不落盘 |
| 探针账户 `vercel-probe-<时间戳>@example.com` | MEMBER / ACTIVE(临时) | 验证 Vercel 生产部署连接的 Supabase 项目;脚本 `finally` 自动删除 | 见 `.tmp-probe-email.txt`(已用后即弃,注意清理残留) |
| Supabase 平台账号 | 仓库外 | 登录 supabase.com Dashboard:用户管理、Auth Hook 挂接、SMTP 配置、config push。项目 `iajphxoezjqaeqvxjqdb`(ap-northeast-2),组织 ZDong | 平台账号密码,不在仓库 |
| Vercel 账号 | 仓库外 | 部署平台;本地已 `vercel link`(项目名 `personal-archive`),生产地址 `https://personal-archive-ochre.vercel.app` | Dashboard 登录或 `VERCEL_TOKEN` |
| GitHub 账号 `ZDong02` | 仓库外 | 源码仓库 `ZDong02/Personal-Archive`,Vercel 导入来源 | GitHub 账号 |

### RLS 测试账户明细(`.env.test.local`)

| 变量前缀 | 邮箱 | 模拟身份 | 覆盖用例 |
|---|---|---|---|
| `RLS_PENDING_*` | `rls-pending@example.com` | MEMBER / PENDING | 待审核用户读不到任何内容 |
| `RLS_ACTIVE_*` | `rls-active@example.com` | MEMBER / ACTIVE | 可读 published、读不到 draft、不能写、不能提权 |
| `RLS_SUSPENDED_*` | `rls-suspended@example.com` | MEMBER / SUSPENDED | 被暂停用户读不到内容 |
| `RLS_OWNER_*` | `owner@example.com` | OWNER / ACTIVE | OWNER 全量可见可写 |

> ⚠️ `RLS_OWNER_PASSWORD` 与 `INIT_OWNER_PASSWORD` 是**同一个密码**——RLS 测试会以真实 OWNER 身份登录并重置其状态。如需独立轮换 OWNER 密码,测试配置要同步改。

---

## 二、凭据与环境变量清单

所有真实值只存在于本地文件(已被 `.gitignore` 排除,git 历史也从未提交过 env 值),模板见 `.env.example`(已跟踪,仅占位符)。

### `.env.local` — 开发/脚本/备份主配置(不入库)

| 变量 | 敏感级别 | 用途 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | 公开 | Supabase 项目地址(浏览器可见,且已公开记录在 deploy 文档) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 公开 | 浏览器端客户端密钥(`sb_publishable_...` 设计为可公开) |
| `SUPABASE_SERVICE_ROLE_KEY` | **最高机密** | 绕过 RLS 的服务端密钥:注册创建账户、媒体取流、后台审核操作、init-owner/backup 脚本。**绝不进入客户端代码、`NEXT_PUBLIC_` 前缀或任何文档** |
| `SUPABASE_JWT_SECRET` | — | 预留,当前代码未使用,可不配置 |
| `BACKUP_DATABASE_URL` | **机密** | `pg_dump` 连接串(含数据库密码),走 Session Pooler `aws-0-ap-northeast-2.pooler.supabase.com:5432`。泄露=全库访问权 |
| `BACKUP_ENCRYPTION_KEY` | 机密 | GPG 加密 recipient(公钥指纹/邮箱 `backup@personal-archive.local`);对应**私钥必须离线另行保管** |
| `AUDIT_IP_SALT` | 机密 | 审计 IP 哈希盐(预留,当前代码未消费) |
| `BACKUP_BUCKET` / `MEDIA_BUCKET` / `BACKUP_MEDIA_BUCKET` | 非敏感 | 桶名,默认 `backups` / `media` / `backups` |
| `ALERT_WEBHOOK_URL` | 低敏 | 备份失败告警 webhook(**当前留空未启用**) |
| `INIT_OWNER_EMAIL` / `INIT_OWNER_PASSWORD` / `INIT_OWNER_USERNAME` | 机密 | OWNER 凭据:①一次性初始化脚本 `npm run owner:init`;②视觉检查脚本 `npm run visual:check` 用它登录本地站点 |
| `VERCEL_OIDC_TOKEN` | 机密(短期) | Vercel CLI 自动写入,勿提交勿外传 |

### `.env.test.local` — RLS 测试专用(不入库)

| 变量 | 敏感级别 | 用途 |
|---|---|---|
| `SUPABASE_TEST_URL` / `SUPABASE_TEST_ANON_KEY` | 公开级 | 测试项目连接 |
| `SUPABASE_TEST_SERVICE_ROLE_KEY` | **最高机密** | 测试项目的 service role(重置测试账户、清理数据) |
| `RLS_{PENDING,ACTIVE,SUSPENDED,OWNER}_EMAIL/_PASSWORD` | 机密 | 4 个测试账户登录凭据 |
| `SUPABASE_TEST_SITE_URL` | 非敏感 | 本地站点地址,默认 `http://127.0.0.1:3001`(注意不是 3000) |

### 不入仓库存放的凭据(仓库外保管)

| 凭据 | 存放位置 | 用途 |
|---|---|---|
| **GPG 备份私钥** | 部署者本地/离线介质,**严禁入仓、严禁上应用服务器** | 恢复备份时 `gpg --decrypt` |
| SMTP 凭据(Resend API Key / SendGrid API Key / Gmail 应用密码) | Supabase Dashboard → Authentication → Emails → SMTP Settings(**未配置**) | 找回密码/邮箱变更邮件 |
| Supabase / Vercel / GitHub 平台账号密码 | 各平台自己的登录体系 | Dashboard/控制台管理 |

### Vercel 运行时环境变量(部署时在 Dashboard/CLI 配置)

Production 与 Preview 只配 **4 个**:`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`、`SUPABASE_SERVICE_ROLE_KEY`、`AUDIT_IP_SALT`。
**禁止**配置到 Vercel 运行时:`BACKUP_*`、`INIT_OWNER_*`、`ALERT_WEBHOOK_URL`、桶名变量(Vercel 运行时无 `pg_dump`/`gpg`,配了也无法执行备份)。

---

## 三、账号体系规则(站长必读)

### 角色与权限

- **OWNER**(全站唯一,数据库层有唯一约束保证):读写全部数据表与媒体;`/admin` 后台唯一入口;是唯一能写数据的角色。
- **MEMBER**:仅在 ACTIVE 状态可读内容(文章仅 published);对全部业务表**无任何写权限**;直接访问 `/admin` 得到 404;读图只能走 `/media/[id]` 私有出口。
- 防提权护栏(数据库触发器 `guard_profile_privileges`):API 路径禁止改 role、禁止改自己的 status、注册时传入 `role=OWNER` 会被忽略强制落为 MEMBER/PENDING;全站无任何 HTTP 提权入口——**OWNER 只能由 `scripts/init-owner.ts` 脚本创建**。

### 状态与登录行为

| 状态 | 登录后表现 |
|---|---|
| PENDING | 重定向到 `/pending`,等待审核;看不到任何内容 |
| ACTIVE | 正常浏览全部内容 |
| SUSPENDED | 重定向到 `/suspended`;同时被 Supabase Auth 层 ban(按所选时长,最长≈100 年),到期前密码登录本身会被拒 |
| REJECTED | 重定向到 `/rejected`(提示可重新申请,提供"重新申请"入口);Auth 层同样被永久 ban。拒绝原因记录在后台与审计日志中,状态页本身不显示 |

OWNER 在 `/admin/users` 可执行:批准(仅 PENDING)、拒绝(仅 PENDING,需 1–40 字原因+输入该用户的邮箱或用户名确认)、暂停(仅 ACTIVE,24h/7天/30天/永久+原因+确认输入)、恢复(SUSPENDED/REJECTED → ACTIVE)。所有操作写入审计日志。

### 注册与密码规则

- **注册不发送任何验证邮件**(项目级邮箱确认已关闭 + 服务端 Admin API 直接创建已确认账户),注册后直接进入 `/pending`。**人工审核是访问内容的唯一、也是最后的安全门槛**——审核时建议核对注册邮箱,这条设计(决策 D-017)必须永久保留。
- 密码:注册/重置均要求**至少 12 位**(应用层强制;Supabase 项目层只设了 6 位,以应用层为准)。
- 登录限流:每 IP 5 分钟 30 次;JWT 有效期 1 小时。
- 审核的时间差:权限写在 JWT claims 里(签发时固化),OWNER 批准后用户**最长 1 小时内**旧 token 仍带旧状态,重新登录后完全生效。

### 审计日志

- profiles 的 status/role 变更由数据库触发器自动记录;后台四个审核操作各显式写一条(`user.approved/rejected/suspended/restored`)。
- IP 只存加盐 SHA-256 哈希,不存明文。日志**不可删除**,仅 OWNER 可读,在 `/admin/security` 展示最近 100 条。

---

## 四、注意事项与风险操作

### 🔴 高风险/红线

1. **密钥不入仓库**: `.env.local`、`.env.test.local`、GPG 私钥严禁提交。`.gitignore` 已排除 `.env*`(保留 `.env.example`),git 历史已验证干净。
2. **⚠️ 当前工作区有 4 个未忽略的临时文件**:`.tmp-mgmt-probe.mjs`、`.tmp-probe-login.mjs`、`.tmp-probe-email.txt`、`.tmp-probe-password.txt`(生产探针遗留,后者是**明文密码文件**)。`.gitignore` 没有 `.tmp` 规则,`git add .` 会把它们暂存。**诊断完成后立即删除,删除前不要执行 `git add .`**。
3. **`SUPABASE_SERVICE_ROLE_KEY` 只在服务端**:绝不出现在客户端组件、`NEXT_PUBLIC_` 前缀、截图或文档中(构建产物有 grep 校验兜底)。
4. **不要在生产 Supabase 项目上执行覆盖式整库恢复**(文档明确"风险高");恢复演练一律用新项目/独立数据库。
5. **不要用完整的 `supabase/config.jsonc` 直接 `config push`**:它含本地默认值会覆盖远端无关设置。定向修改 Auth 设置用最小配置(只声明目标字段)先 `config diff --remote=<ref>` 预览再 push。
6. **部署前轮换机密**:在对话/协作中传递过的数据库密码与 `service_role`/secret key,上线前轮换。
7. **GPG 私钥离线保管**:不在应用服务器、不在代码仓库;恢复用部署者本地私钥。禁止把 GitHub 当备份仓库、备份与图片同桶、明文备份长期留在应用服务器。

### 🟡 部署/上线前必须完成

1. 生产 Supabase 项目:**重新启用 Custom Access Token Hook**(指向 `public.custom_access_token_hook`)——迁移不会自动挂接,不挂则 claims 缺失、所有人按 PENDING 处理。生产项目的迁移与 OWNER 初始化也要重做。
2. Supabase URL Configuration:Site URL 设生产域名;Redirect URLs 加 `https://<域名>/**` 与 `http://localhost:3000/**`,否则密码重置链接会被拒。
3. 确认部署环境(Vercel)不保留 `INIT_OWNER_*`;Vercel 运行时只配 4 个变量(见第二节)。
4. 用第二个 Supabase 项目做一次**平台级整库恢复演练**并记录到 `docs/restore-test.md`(目前只做过 public schema 与同实例独立数据库演练)。
5. 替换演示照片为站长本人素材,登记 `docs/assets-license.md`。
6. 复核 `docs/backup.md` 的套餐/PITR 两行"待填写"项。
7. 核查 Supabase Dashboard → Authentication → Users 有无 `vercel-probe-` 开头的残留用户(探针脚本崩溃时会残留 ACTIVE 账户),有则删除。
8. **生产部署状态待确认**:`docs/deploy-vercel.md` 写"部署尚未执行",但探针脚本(2026-12-12)针对 `https://personal-archive-ochre.vercel.app` 做过真实登录测试,说明已存在一个可达的部署;探针注释推断生产可能连接的是 Vercel 集成注入的**另一个空 Supabase 项目**。上线前必须确认生产连接的是哪个项目、环境变量是否配齐,并处理该部署(或其集成的去留)。

### 🟡 运维注意

1. **备份调度**:每日 DB 备份(UTC 18:00 / 北京 02:00)与媒体备份由**本地或 CI** 执行 `npm run backup:db` / `backup:media`,**不能放进 Vercel Function/Cron**(无 `pg_dump`/`gpg`)。备份连接必须走 Session Pooler 5432(直连仅 IPv6,事务池化 6543 不支持 `pg_dump`)。
2. **备份失败告警未启用**:`ALERT_WEBHOOK_URL` 留空,备份失败只落库并在 `/admin/security` 显示,不会主动推送——如需及时发现失败,补配该变量。
3. **保留策略**:日备 14 / 周备 8 / 月备 12,由备份桶生命周期规则或外部脚本执行(具体落地方式待定);**每月做一次真实恢复测试**并记录。
4. **SMTP 未配置 → 自助找回密码当前不可用**:注册不受影响,但忘记密码无自助途径。站长可在 Supabase Dashboard → Authentication → Users 手动改密,或配置 Custom SMTP(凭据只放 Dashboard,不入仓库)。配置后核对 URL Configuration。
5. **RLS 测试前提**:需要 `.env.test.local` + **运行中的本地站点**(端口 3001);每次运行会把 4 个测试账户强制重置为固定状态(后台手工改过的状态会被覆盖),测试只清理 `rls-` 前缀数据,不碰站长内容。
6. **OWNER 凭据的第二个消费方**: `npm run visual:check` 会读取 `INIT_OWNER_*` 并以 OWNER 身份登录本地站点——这两个变量不只是"一次性",清理 `.env.local` 时注意。
7. 备份快照语义:恢复库中 `backup_runs` 行显示 `running` 不是数据损坏(备份文件生成时该行尚未完成)。

### ℹ️ 已核实无风险项

- git 全历史从未提交过 env 值/密钥文件(仅 `.env.example` 占位符);`.vercel/`、`supabase/.temp/` 均被正确忽略。
- 全站隐私策略:robots.txt `Disallow: /` + 页面 noindex,不生成 sitemap。
- fixtures、design、lighthouse、`.claude/launch.json`、`next.config.ts` 等目录均已排查,无账号/凭据内容。

---

## 五、遗留待确认事项

| # | 事项 | 建议 |
|---|---|---|
| 1 | `owner@example.com` 是示例值还是真实站长邮箱?OWNER 密码如何交接保管? | 改用真实邮箱;密码入密码管理器 |
| 2 | 生产 Vercel 部署(`personal-archive-ochre.vercel.app`)连接的是哪个 Supabase 项目? | 在 Vercel Dashboard 核实环境变量来源 |
| 3 | 是否为 OWNER 启用 MFA(Supabase Pro 功能,当前未启用)或定期换密? | OWNER 是全站唯一管理员,建议至少定期换密 |
| 4 | `RLS_OWNER_PASSWORD` 复用真实 OWNER 密码是否有意? | 可为测试单独建 OWNER 以便独立轮换 |
| 5 | `AUDIT_IP_SALT` 已配置但代码未消费 | 确认是预留还是应移除以减小泄露面 |
| 6 | `.tmp-*` 探针文件何时删除? | 尽快,删除前勿 `git add .` |
| 7 | `ALERT_WEBHOOK_URL` 是否接入告警渠道? | 建议接入(备份失败目前无推送) |

---

## 相关文档

- [部署与 Vercel 环境变量](deploy-vercel.md) · [邮件与 SMTP](email-smtp.md) · [备份与恢复](backup.md) · [恢复演练记录](restore-test.md) · [QA 记录](qa.md) · [决策记录(见 D-009/D-014/D-015/D-017)](decisions.md)
