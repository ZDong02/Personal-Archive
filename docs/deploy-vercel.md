# Vercel 部署

> 状态：部署尚未执行。需要 Vercel 账号授权（Dashboard 导入或 CLI 登录/Token）。

## 1. 导入项目

1. 在 Vercel Dashboard → **Add New → Project** 导入 GitHub 仓库
   `ZDong02/Personal-Archive`。
2. Framework Preset：Next.js（自动识别）。
3. Install Command：`npm install`；Build Command：`npm run build`。
4. Node.js Version：24.x（若不可选则 22.x；Next.js 16 要求 ≥20.9）。
5. 建议 Functions Region：`icn1`（首尔，靠近 Supabase `ap-northeast-2`）。

## 2. 环境变量（Production 与 Preview）

| 变量 | 用途 | 说明 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | 浏览器/服务端 | `https://iajphxoezjqaeqvxjqdb.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 浏览器/服务端 | `sb_publishable_...`；旧项目可用 `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| `SUPABASE_SERVICE_ROLE_KEY` | 仅服务端 | `<service-role-secret>`；**绝不能**出现在客户端或 `NEXT_PUBLIC_` 前缀 |
| `AUDIT_IP_SALT` | 审计盐 | 若使用审计 IP 哈希则配置 |

以下变量只用于**本地/CI 脚本**，不要配置到 Vercel 运行时：

- `BACKUP_DATABASE_URL`、`BACKUP_ENCRYPTION_KEY`、`BACKUP_BUCKET`、`MEDIA_BUCKET`、
  `BACKUP_MEDIA_BUCKET`、`ALERT_WEBHOOK_URL`
- `INIT_OWNER_*`（OWNER 已创建，运行时不需要）

`SUPABASE_JWT_SECRET` 当前代码未使用，可不配置。

## 3. Supabase URL 配置

Dashboard → **Authentication → URL Configuration**：

- **Site URL**：`https://<你的域名>`（Vercel 默认域名或自定义域名）
- **Redirect URLs**：
  - `https://<你的域名>/**`
  - `http://localhost:3000/**`（本地开发）

否则验证邮件与密码重置链接会被 Supabase 拒绝或回退到旧地址。

## 4. 部署

选择 **Deploy**。若使用 CLI：

```powershell
npx vercel login          # 浏览器登录（或设置 VERCEL_TOKEN）
npx vercel --prod
```

CLI 部署同样需要先在 Dashboard/CLI 中设置环境变量。

## 5. 部署后检查

1. 匿名访问 `/` → 302/307 到 `/login`。
2. OWNER 登录 → 首页；页头出现 SIGN OUT（OWNER 另有 ADMIN）。
3. `/admin` 200；`/admin/users`、`/admin/content`、`/admin/media`、`/admin/settings` 可读。
4. `/media/<id>?variant=480&format=avif` 对 ACTIVE 用户 200，匿名 302。
5. `robots.txt` 为 `Disallow: /`；页面响应头/metadata 为 noindex。
6. `/register` 不发送邮件，直接进入 `/pending`；找回密码需配置 SMTP（见 `docs/email-smtp.md`）。

## 6. 备份

Vercel 运行时不含 `pg_dump` / `gpg`，不要把备份脚本放进 Vercel Function 或 Vercel Cron。
每日备份应由本地或 CI 调度器执行 `npm run backup:db` / `npm run backup:media`，详见 `docs/backup.md`。

## 7. 安全

- 部署前轮换在对话中传递过的数据库密码与 `service_role` / secret key。
- 生产 Supabase 项目需重新启用 Custom Access Token Hook 并配置 SMTP。
- 不要把 `.env.local`、`.env.test.local`、备份私钥提交到仓库。
