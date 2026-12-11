# 邮件发送与 SMTP

> 状态：注册确认与密码重置的邮件**真实投递尚未验证**。测试中 Supabase 内置邮件服务返回
> `429 over_email_send_rate_limit`；生产前必须配置自定义 SMTP（或调高限流后仅用于测试）。

## 为什么必须配置 SMTP

- Supabase 内置邮件服务有严格的小时限流，测试项目已触发 `over_email_send_rate_limit`。
- 内置服务不适合生产：投递信誉、退信处理、模板与域名校验都受限。
- 注册验证、找回密码、邮箱变更都依赖 Auth 邮件。

## 配置步骤（Dashboard）

1. 打开 Supabase Dashboard → **Authentication** → **Emails** → **SMTP Settings**。
2. 启用 Custom SMTP，填写：
   - Host / Port（465 或 587）
   - Username / Password
   - Sender email / Sender name
3. 保存后使用 Dashboard 的 **Send test email**（若可用）验证。
4. 如仍使用内置服务测试，可在 **Authentication → Rate Limits** 调高每小时邮件数；生产不建议。
5. 在 **Authentication → URL Configuration** 配置 Site URL 与 Redirect URLs（见 `docs/deploy-vercel.md`）。

## 常见服务商参数

| 服务商 | Host | Port | Username | Password | Sender |
|---|---|---|---|---|---|
| Resend | `smtp.resend.com` | 465 | `resend` | API Key | 已验证域名下的地址 |
| SendGrid | `smtp.sendgrid.net` | 465/587 | `apikey` | API Key | 已验证发件人 |
| Gmail | `smtp.gmail.com` | 465 | Gmail 地址 | 应用专用密码 | 同一地址 |

SMTP 密码只放在 Supabase Dashboard（或 Management API 的受控配置中），不要写入仓库或 `.env.local` 以外的位置。

## 验证清单

1. 用临时邮箱在 `/register` 注册，确认收到验证邮件。
2. 点击邮件链接，确认落到 `/pending`，且 `auth.users.email_confirmed_at` 已写入。
3. 用 `/forgot-password` 请求重置邮件，点击链接落到 `/reset-password` 并成功改密。
4. 验证后删除测试账户与临时邮箱。

## 与 RLS 测试的关系

`tests/rls.spec.ts` 第 9 条为避免触发邮件限流，改用 Admin API 创建已确认用户；它验证的是
`handle_new_user` 触发器不会接受注册时传入的 `role=OWNER`。公共 `signUp` 接口的邮件投递需在上述
SMTP 配置完成后单独验证。
