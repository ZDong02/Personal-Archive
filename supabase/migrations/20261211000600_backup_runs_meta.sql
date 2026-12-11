-- 备份附加信息：sha256 校验和等（scripts/backup-db.ts 写入）。

alter table public.backup_runs
  add column if not exists meta jsonb not null default '{}'::jsonb
  check (jsonb_typeof(meta) = 'object');
