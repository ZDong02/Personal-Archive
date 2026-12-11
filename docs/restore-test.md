# 恢复演练记录

> 2026-12-11 完成首次恢复演练（本机独立 PostgreSQL，仅 `public` schema）。发布前仍须用第二个 Supabase 项目做一次完整项目恢复。

| 日期 | 备份对象路径 | 目标环境 | 结果 | 校验摘要 | 责任人 |
|---|---|---|---|---|---|
| 2026-12-11 | `backups/db/2026/2026-12-11T11-27-59-599Z.sql.gz.gpg` | 本机独立 PostgreSQL 17.12 临时实例（127.0.0.1:55432） | 成功 | 4 profiles / 16 RLS 表 / 58 策略 / 0 孤儿 profile；行数与源库一致 | 站长 |
| 2026-12-11 | 同上 | 同一 Supabase 实例的独立数据库 `restore_full` | 成功（平台 `vault.secrets` 数据跳过） | public / auth / storage 全量一致：4 profiles、4 auth.users、2 桶、1 对象、16 RLS 表、58 策略、4 存储策略、0 孤儿 | 站长 |

## 2026-12-11

- 备份对象：`backups/db/2026/2026-12-11T11-27-59-599Z.sql.gz.gpg`（55,262 bytes，sha256 `3eedb05bc404f067818e987c7748d01558e32fa9e076ea6908a7b23476a4d193`）
- 解密：成功（GPG recipient `Personal Archive Backup <backup@personal-archive.local>`，指纹 `DC90B50C8C087BAE6216669997E10F538ECD8830`）
- 恢复目标：本机独立 PostgreSQL 17.12 临时集群，仅恢复 `public` schema；`auth.users` 以 ID 存根满足外键，不覆盖线上项目
- 恢复命令：`psql "$RESTORE_URL" -v ON_ERROR_STOP=1 -f public-only.sql`（退出码 0）
- 校验：profiles 4；articles 0；media 0；site_settings 1；article_categories 5；backup_runs 2；admin_audit_logs 4；RLS 表 16；策略 58；孤儿 profile 0；owner 角色 OWNER/ACTIVE
- 媒体抽查：媒体桶暂无真实对象；另用临时对象验证 `backup:media` 首次复制 1、二次复制 0、备份对象内容一致，随后清理
- 耗时：约 10 分钟
- 遗留问题：
  - 未恢复 `auth` / `storage` / `realtime` 等 Supabase 内部 schema；完整项目恢复仍须在发布前用第二个 Supabase 项目演练。
  - 备份文件生成时本次 `backup_runs` 行尚为 `running`，恢复库中该行为 `running`，源库为 `success`；属于备份快照语义，不是数据损坏。
  - 单项目限制下未执行覆盖式整库恢复；该操作风险高，不建议在生产项目执行。

## 记录模板

```markdown
## YYYY-MM-DD

- 备份对象：`backups/db/YYYY/...sql.gz.gpg`
- 解密：成功 / 失败（记录 GPG 指纹）
- 恢复目标：新项目/独立数据库，不覆盖生产
- 恢复命令：`psql "$TEST_DATABASE_URL" -f backup.sql`
- 校验：profiles __ 行；articles __ 行（published __）；media __ 行；variants JSON 可解析
- 媒体抽查：`/media/<uuid>?variant=960&format=avif` 返回 200
- 耗时：__ 分钟
- 遗留问题：__
```

## 2026-12-11 整库恢复（同一实例独立数据库）

- 在同一 Supabase 实例执行 `CREATE DATABASE restore_full`（postgres 角色具备 CREATEDB），恢复完整 dump（316,567 bytes）。
- 恢复过程：
  - 移除 `realtime.list_changes_sync` 的 `SET log_min_messages TO 'fatal'` 属性（postgres 非超级用户，无法设置该参数）。
  - `vault.secrets` 数据 COPY 报 `permission denied for table secrets`（1 条错误），平台内部数据未恢复；其余对象与数据全部成功。
- 校验：public profiles 4 / articles 0 / media 0 / site_settings 1 / article_categories 5 / backup_runs 2 / admin_audit_logs 4；auth.users 4 / auth.identities 4；storage.buckets 2 / storage.objects 1；RLS 16 表 / 58 策略 / 4 存储策略；孤儿 profile 0；OWNER 与测试账户角色状态一致；邮箱已验证标记一致。
- 结论：应用数据（public + auth + storage）可完整恢复；Supabase 平台内部 schema（realtime / vault 等）无法用 postgres 角色完整恢复。真正的平台级整库恢复仍需第二个 Supabase 项目或 Supabase 官方恢复能力。
- 清理：`DROP DATABASE restore_full WITH (FORCE)`。
