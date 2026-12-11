/**
 * 媒体备份（13 章）：把业务桶对象（原图 + 变体）同步到独立备份桶。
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

  let offset = 0;
  let copied = 0;
  const limit = 1000;

  while (true) {
    const { data: objects, error } = await admin.storage.from(sourceBucket).list("", {
      limit,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw error;
    if (!objects || objects.length === 0) break;

    for (const object of objects) {
      if (object.id === null) continue; // 目录占位，不是对象。
      const source = `${object.name}`;
      const target = `media/${source}`;
      const { data: exists } = await admin.storage.from(backupBucket).list("media", {
        search: object.name,
        limit: 1,
      });
      if (exists && exists.length > 0) continue;

      const { data: file, error: downloadError } = await admin.storage.from(sourceBucket).download(source);
      if (downloadError) throw downloadError;
      const { error: uploadError } = await admin.storage
        .from(backupBucket)
        .upload(target, file, { contentType: object.metadata?.mimetype ?? "application/octet-stream", upsert: false });
      if (uploadError) throw uploadError;
      copied += 1;
    }

    if (objects.length < limit) break;
    offset += limit;
  }

  console.log(`Media sync complete: ${copied} new objects copied to ${backupBucket}/media/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
