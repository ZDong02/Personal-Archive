/**
 * 媒体备份（13 章）：把业务桶对象（原图 + 变体）同步到独立备份桶。
 * 桶按 `{mediaId}/文件` 分层，脚本逐目录下钻；根层散落对象同样处理。
 * 与数据库备份分开调度，互不阻塞。
 *
 * 用法：
 *   npx tsx scripts/sync-media.ts
 */
import { createClient } from "@supabase/supabase-js";

async function main() {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // 依赖外部环境变量。
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const sourceBucket = process.env.MEDIA_BUCKET ?? "media";
  const backupBucket = process.env.BACKUP_MEDIA_BUCKET ?? "backups";
  if (!url || !serviceKey) throw new Error("需要 NEXT_PUBLIC_SUPABASE_URL 与 SUPABASE_SERVICE_ROLE_KEY");

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });

  let copied = 0;
  const limit = 1000;

  async function listPage(bucketName: string, folder: string, offset: number) {
    const { data, error } = await admin.storage.from(bucketName).list(folder, {
      limit,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw error;
    return data ?? [];
  }

  /** 备份桶同名目录里已存在的对象名；翻页取全，避免大目录漏判重复。 */
  async function existingNames(prefix: string) {
    const known = new Set<string>();
    let offset = 0;
    while (true) {
      const entries = await listPage(backupBucket, prefix, offset);
      for (const entry of entries) known.add(entry.name);
      if (entries.length < limit) return known;
      offset += limit;
    }
  }

  // 根层是目录占位（id === null），必须逐层下钻；否则对分层布局恒为 0 复制且静默成功。
  async function copyFolder(folder: string) {
    let offset = 0;
    while (true) {
      const entries = await listPage(sourceBucket, folder, offset);
      if (entries.length === 0) return;
      const prefix = folder ? `media/${folder}` : "media";
      const known = await existingNames(prefix);

      for (const entry of entries) {
        const source = folder ? `${folder}/${entry.name}` : entry.name;
        if (entry.id === null) {
          await copyFolder(source);
          continue;
        }
        if (known.has(entry.name)) continue;

        const { data: file, error: downloadError } = await admin.storage.from(sourceBucket).download(source);
        if (downloadError) throw downloadError;
        const { error: uploadError } = await admin.storage
          .from(backupBucket)
          .upload(`${prefix}/${entry.name}`, file, {
            contentType: entry.metadata?.mimetype ?? "application/octet-stream",
            upsert: false,
          });
        if (uploadError) throw uploadError;
        copied += 1;
      }

      if (entries.length < limit) return;
      offset += limit;
    }
  }

  await copyFolder("");

  console.log(`Media sync complete: ${copied} new objects copied to ${backupBucket}/media/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
