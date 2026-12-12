"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { getSessionClaims, isOwner } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const SIZES = [480, 960, 1440, 2048] as const;
const MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

interface VariantPaths {
  avif?: { path: string; bytes: number };
  webp?: { path: string; bytes: number };
}

/**
 * 上传媒体（16.2）：应用 EXIF 方向 → 剥离元数据 → 480/960/1440/2048 × AVIF/WebP
 * → 私有桶 + media 行。运行时不转换；/media/[id] 只转发。
 */
export async function uploadMediaAction(formData: FormData): Promise<void> {
  if (!isSupabaseConfigured()) redirect("/admin/media?error=config");
  const claims = await getSessionClaims();
  if (!isOwner(claims)) redirect("/admin/media?error=forbidden");

  const file = formData.get("file");
  const alt = String(formData.get("alt") ?? "").trim();
  if (!(file instanceof File) || file.size === 0) {
    redirect(`/admin/media?error=${encodeURIComponent("请选择图片文件")}`);
  }
  if (file.size > MAX_BYTES) {
    redirect(`/admin/media?error=${encodeURIComponent("文件超过 20MB")}`);
  }
  if (!ALLOWED.has(file.type)) {
    redirect(`/admin/media?error=${encodeURIComponent("仅支持 JPEG / PNG / WebP")}`);
  }
  if (alt.length === 0 || alt.length > 60) {
    redirect(`/admin/media?error=${encodeURIComponent("alt 需为 1–60 字")}`);
  }

  const input = Buffer.from(await file.arrayBuffer());

  // 已写入存储的对象路径；中途失败时在 catch 里回收，避免留下孤儿对象。
  const uploadedPaths: string[] = [];
  let admin: ReturnType<typeof createAdminSupabase> | undefined;

  try {
    const metadata = await sharp(input).metadata();
    if (!metadata.width || !metadata.height) throw new Error("无法读取图片尺寸");
    const orientation = metadata.orientation ?? 1;
    const swapped = orientation >= 5 && orientation <= 8;
    const width = swapped ? metadata.height : metadata.width;
    const height = swapped ? metadata.width : metadata.height;

    // .rotate() 应用 EXIF 方向；sharp 默认剥离全部元数据（不调用 withMetadata）。
    // 原格式保留为回退（16.2）：JPEG / PNG / WebP 各自重新编码，不改变格式。
    const encoded =
      file.type === "image/png"
        ? { buffer: await sharp(input).rotate().png().toBuffer(), ext: "png", mime: "image/png" }
        : file.type === "image/webp"
          ? { buffer: await sharp(input).rotate().webp({ quality: 90 }).toBuffer(), ext: "webp", mime: "image/webp" }
          : {
              buffer: await sharp(input).rotate().jpeg({ quality: 90, mozjpeg: true }).toBuffer(),
              ext: "jpg",
              mime: "image/jpeg",
            };

    const original = encoded.buffer;
    const id = randomUUID();
    admin = createAdminSupabase();
    const bucket = admin.storage.from("media");
    const storagePath = `${id}/original.${encoded.ext}`;

    uploadedPaths.push(storagePath);
    const uploadOriginal = await bucket.upload(storagePath, original, {
      contentType: encoded.mime,
      upsert: false,
    });
    if (uploadOriginal.error) throw uploadOriginal.error;

    const variants: Record<string, VariantPaths> = {};
    for (const size of SIZES) {
      if (size > width) continue;
      const base = sharp(input).rotate().resize({ width: size, withoutEnlargement: true });

      const avif = await base.clone().avif({ quality: 60 }).toBuffer();
      const webp = await base.clone().webp({ quality: 80 }).toBuffer();

      const avifPath = `${id}/${size}.avif`;
      const webpPath = `${id}/${size}.webp`;
      uploadedPaths.push(avifPath, webpPath);
      const [uploadAvif, uploadWebp] = await Promise.all([
        bucket.upload(avifPath, avif, { contentType: "image/avif", upsert: false }),
        bucket.upload(webpPath, webp, { contentType: "image/webp", upsert: false }),
      ]);
      if (uploadAvif.error) throw uploadAvif.error;
      if (uploadWebp.error) throw uploadWebp.error;

      variants[String(size)] = {
        avif: { path: avifPath, bytes: avif.length },
        webp: { path: webpPath, bytes: webp.length },
      };
    }

    const { error } = await admin.from("media").insert({
      id,
      storage_path: storagePath,
      file_name: file.name.slice(0, 200),
      mime_type: encoded.mime,
      width,
      height,
      original_bytes: original.length,
      alt_text: alt,
      variants,
      exif_stripped: true,
    });
    if (error) throw error;

    await admin.from("admin_audit_logs").insert({
      actor_id: claims?.sub ?? null,
      action: "media.uploaded",
      target_type: "media",
      target_id: id,
      meta: { file_name: file.name, variants: Object.keys(variants) },
    });

    revalidatePath("/admin/media");
  } catch (error) {
    if (admin && uploadedPaths.length > 0) {
      // Storage 的 remove 对不存在的路径静默跳过；回收失败只记录，不掩盖原始错误。
      const { error: cleanupError } = await admin.storage.from("media").remove(uploadedPaths);
      if (cleanupError) {
        console.error("清理未完成的上传对象失败：", cleanupError.message);
      }
    }
    const message = error instanceof Error ? error.message : "上传失败";
    redirect(`/admin/media?error=${encodeURIComponent(message)}`);
  }

  // redirect() 会抛出 NEXT_REDIRECT；必须放在 try/catch 之外，否则成功路径会被误报为错误。
  redirect("/admin/media?saved=1");
}
