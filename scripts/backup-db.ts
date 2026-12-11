/**
 * 每日数据库备份（13 章）：pg_dump → 压缩 → GPG/age 加密 → 独立备份桶 → backup_runs。
 * 依赖外部 pg_dump 与 gpg（或 age），缺失时明确失败并写 backup_runs.error。
 *
 * 用法：
 *   BACKUP_DATABASE_URL=... BACKUP_ENCRYPTION_KEY=<recipient> BACKUP_BUCKET=backups \
 *   npx tsx scripts/backup-db.ts
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function run(command: string, args: string[]) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} failed (${result.status}): ${result.stderr || result.stdout}`);
  }
  return result.stdout;
}

async function main() {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // 依赖外部环境变量。
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const databaseUrl = process.env.BACKUP_DATABASE_URL;
  const recipient = process.env.BACKUP_ENCRYPTION_KEY;
  const bucketName = process.env.BACKUP_BUCKET ?? "backups";

  if (!url || !serviceKey || !databaseUrl || !recipient) {
    throw new Error(
      "备份需要 NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / BACKUP_DATABASE_URL / BACKUP_ENCRYPTION_KEY。",
    );
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const now = new Date();
  const stamp = now.toISOString().replace(/[:.]/g, "-");

  const { data: runRow, error: runError } = await admin
    .from("backup_runs")
    .insert({ status: "running", started_at: now.toISOString() })
    .select("id")
    .single();
  if (runError || !runRow) throw runError ?? new Error("无法创建 backup_runs 行");

  const base = path.join(tmpdir(), `pa-backup-${stamp}`);
  const sql = `${base}.sql`;
  const compressed = `${base}.sql.gz`;
  const encrypted = `${base}.sql.gz.gpg`;

  try {
    run("pg_dump", ["--format=plain", "--no-owner", "--no-privileges", `--dbname=${databaseUrl}`, `--file=${sql}`]);
    const { writeFileSync } = await import("node:fs");
    const gzipped = spawnSync("gzip", ["-c", sql], { maxBuffer: 1024 * 1024 * 1024 });
    if (gzipped.status !== 0 || gzipped.error) {
      throw gzipped.error ?? new Error(`gzip failed: ${gzipped.stderr.toString()}`);
    }
    writeFileSync(compressed, gzipped.stdout);
    run("gpg", ["--batch", "--yes", "--encrypt", "--recipient", recipient, "--output", encrypted, compressed]);

    const bytes = await readFile(encrypted);
    const objectPath = `db/${now.getUTCFullYear()}/${stamp}.sql.gz.gpg`;
    const { error: uploadError } = await admin.storage
      .from(bucketName)
      .upload(objectPath, bytes, { contentType: "application/octet-stream", upsert: false });
    if (uploadError) throw uploadError;

    const checksum = createHash("sha256").update(bytes).digest("hex");
    const { error: updateError } = await admin
      .from("backup_runs")
      .update({
        status: "success",
        finished_at: new Date().toISOString(),
        bytes: bytes.length,
        object_path: objectPath,
        error: null,
        meta: { checksum },
      })
      .eq("id", runRow.id);
    if (updateError) throw updateError;

    const webhook = process.env.ALERT_WEBHOOK_URL;
    if (webhook) {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: `Backup succeeded: ${objectPath} (${bytes.length} bytes)` }),
      }).catch(() => undefined);
    }

    console.log(`Backup complete: ${objectPath} (${bytes.length} bytes, sha256=${checksum})`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await admin
      .from("backup_runs")
      .update({ status: "failed", finished_at: new Date().toISOString(), error: message })
      .eq("id", runRow.id);

    const webhook = process.env.ALERT_WEBHOOK_URL;
    if (webhook) {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: `Backup FAILED: ${message}` }),
      }).catch(() => undefined);
    }
    throw error;
  } finally {
    await Promise.all([sql, compressed, encrypted].map((file) => rm(file, { force: true })));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
