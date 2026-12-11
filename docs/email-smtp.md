# 邮件发送与 SMTP

> 状态：注册已取消邮箱验证（D-017），**注册不发送任何邮件**；SMTP 仅用于找回密码与邮箱变更。
> 当前未配置 SMTP，自助找回密码不可用。

## 当前策略

- **注册**：服务端调用 Admin API `createUser({ email_confirm: true })`，创建即确认，随后自动登录到 `/pending`。
- **审核**：OWNER 在 `/admin/users` 批准后才可阅读内容；人工审核是唯一门槛。
- **找回密码 / 邮箱变更**：仍使用 Supabase Auth 邮件。未配置 SMTP 时该功能不可用。
- 如果不需要自助找回密码，可以不配置 SMTP；站长可在 Supabase Dashboard → Authentication → Users
  中手动处理账户，或后续增加后台重置密码功能。

## 配置 SMTP（仅密码重置需要）

1. 打开 Supabase Dashboard → **Authentication** → **Emails** → **SMTP Settings**。
2. 启用 Custom SMTP，填写 Host / Port（465 或 587）、Username / Password、Sender email / Sender name。
3. 保存后用 **Send test email**（若可用）验证。
4. 在 **Authentication → URL Configuration** 确认 Site URL 与 Redirect URLs（见 `docs/deploy-vercel.md`）。

## 常见服务商参数

| 服务商 | Host | Port | Username | Password | Sender |
|---|---|---|---|---|---|
| Resend | `smtp.resend.com` | 465 | `resend` | API Key | 已验证域名下的地址 |
| SendGrid | `smtp.sendgrid.net` | 465/587 | `apikey` | API Key | 已验证发件人 |
| Gmail | `smtp.gmail.com` | 465 | Gmail 地址 | 应用专用密码 | 同一地址 |

SMTP 密码只放在 Supabase Dashboard（或 Management API 的受控配置中），不要写入仓库。

## 验证清单

1. **注册**：`/register` 提交后直接进入 `/pending`，`auth.users.email_confirmed_at` 已写入，收件箱无验证邮件。
2. **找回密码**（需 SMTP）：`/forgot-password` 收到重置邮件 → 点击链接落到 `/reset-password` → 成功改密。
3. 验证后删除测试账户与临时邮箱。

## 与 RLS 测试的关系

`tests/rls.spec.ts` 第 9 条使用 Admin API 创建已确认用户，与注册 action 走同一路径；它验证
`handle_new_user` 触发器不会接受注册时传入的 `role=OWNER`。注册流程本身已在真实环境验证：
注册 → `/pending` → 批准 → 重登 → 首页。
