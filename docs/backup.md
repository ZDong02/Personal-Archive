# 备份与恢复方案

> 状态：实现完成，尚未在真实 Supabase 项目上演练。部署前必须完成一次真实恢复测试并记录到 `docs/restore-test.md`。

## 1. 能力核实

本项目采用 Supabase Postgres。免费套餐通常不提供可自助配置的 PITR；若项目套餐自带 PITR，仍保留本文的每日逻辑备份，因为 PITR 与逻辑备份的故障域不同。结论需在部署时按实际套餐复核并写入下表。

| 能力 | 状态 | 复核日期 | 备注 |
|---|---|---|---|
| Supabase 套餐 | 待填写 | — | 部署时确认 |
| PITR | 待填写 | — | 若可用，保留逻辑备份作为独立副本 |
| `pg_dump` 连接 | 已验证 | 2026-12-11 | 直连仅 IPv6 且本机不可达；改用 Session Pooler `aws-0-ap-northeast-2.pooler.supabase.com:5432` |
| 私有备份桶 `backups` | 已验证 | 2026-12-11 | 备份对象已加密上传，sha256 记录在 `backup_runs.meta` |

连接与快照说明：

- 事务池化（端口 6543）不支持 `pg_dump`；必须使用直连或 Session Pooler（端口 5432）。
- `backup_runs.meta` 保存 sha256 校验和（迁移 `20261211000600_backup_runs_meta.sql`）。
- 备份文件生成时本次 `backup_runs` 行尚为 `running`，该行会以 `running` 状态进入 dump；上传完成后才更新为 `success`。这是备份快照语义，不是数据损坏。

## 2. 每日数据库备份

- 频率：每日 UTC 18:00（北京时间 02:00），由外部调度器（本地或 CI）调用。Vercel 运行时不含 `pg_dump` / `gpg`，不能用 Vercel Cron 直接执行本脚本。
- 流程：`pg_dump` 逻辑备份 → `gzip` 压缩 → `gpg --encrypt --recipient` 加密 → 写入独立私有桶 `backups/db/YYYY/...sql.gz.gpg` → 更新 `backup_runs`（started/finished/status/bytes/object_path/error）。
- 失败：写 `backup_runs.error`；若配置 `ALERT_WEBHOOK_URL`，发送一条告警。后台 `/admin/security` 顶部显示失败提示。
- 保留：日备 14 份、周备 8 份、月备 12 份。清理策略由备份桶生命周期规则或外部脚本执行；本项目不在应用服务器长期保存明文备份。
- 禁止：只放应用服务器、把 GitHub 当备份仓库、与图片放同一桶。

```powershell
npm run backup:db
```

## 3. 媒体备份

- 频率：每日一次，与数据库备份分开调度，互不阻塞。
- 流程：逐目录遍历私有桶 `media`（对象按 `{mediaId}/文件` 分层，根层目录占位不跳过而是下钻），跳过备份桶同名目录中已有对象，复制到 `backups/media/{mediaId}/`。
- 保留：按备份桶生命周期策略；媒体备份与数据库备份独立恢复。

```powershell
npm run backup:media
```

## 4. 密钥与环境

| 变量 | 用途 |
|---|---|
| `BACKUP_DATABASE_URL` | `pg_dump` 直连地址，**仅服务端** |
| `BACKUP_ENCRYPTION_KEY` | GPG recipient（公钥指纹/邮箱） |
| `BACKUP_BUCKET` | 备份桶名，默认 `backups` |
| `MEDIA_BUCKET` | 业务媒体桶，默认 `media` |
| `BACKUP_MEDIA_BUCKET` | 媒体备份桶，默认 `backups` |
| `ALERT_WEBHOOK_URL` | 可选失败告警 |

私钥不得放在应用服务器或代码仓库。恢复时使用部署者本地或离线保管的私钥。

## 5. 恢复演练步骤

1. 从 `backup_runs` 找到最新成功的 `object_path`。
2. 从私有备份桶下载 `.gpg` 文件到离线安全目录。
3. `gpg --decrypt` 解密 → `gunzip` 解压 → 得到 SQL 明文。
4. 在**新的** Supabase 测试项目中 `psql` 恢复，不覆盖生产。
5. 抽样核对：`profiles` 行数、`articles` 状态、`media.variants` JSON、关联表完整性。
6. 媒体恢复：从 `backups/media/` 复制对象回 `media` 桶，抽查 `/media/[id]` 返回。
7. 在 `docs/restore-test.md` 记录日期、对象路径、校验结果、耗时与责任人。

每月一次真实恢复测试。未完成演练前，不得声称备份可恢复。

> 2026-12-11 首次恢复演练因只有一个 Supabase 项目，改用本机独立 PostgreSQL 恢复 `public` schema（详见 `docs/restore-test.md`）；完整项目恢复仍按上述步骤在第二个 Supabase 项目执行。
