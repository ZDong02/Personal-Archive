/**
 * 媒体预处理（16.2）：应用 EXIF 方向 → 剥离元数据 → 480/960/1440/2048 四档
 * → 每档 AVIF 与 WebP → 原始格式回退 → 写入输出目录并返回可入库的 variants JSON。
 *
 * 用法：
 *   npx tsx scripts/process-media.ts <input> <output-dir> <media-id>
 *
 * 说明：管理后台上传走 app/(admin)/admin/media/actions.ts，逻辑与此脚本一致；
 * 本脚本用于批处理/恢复，不依赖 Next.js 运行时。
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SIZES = [480, 960, 1440, 2048] as const;
const FORMATS = ["avif", "webp"] as const;

async function main() {
  const [, , input, outputDir, mediaId] = process.argv;
  if (!input || !outputDir || !mediaId) {
    console.error("用法: npx tsx scripts/process-media.ts <input> <output-dir> <media-id>");
    process.exit(1);
  }

  const source = await import("node:fs/promises").then((fs) => fs.readFile(input));
  const metadata = await sharp(source).metadata();
  if (!metadata.width || !metadata.height) throw new Error("无法读取图片尺寸");

  // 与上传 action 一致：orientation 5–8 时宽高互换，否则竖图的变体判断与 manifest 尺寸会写反。
  const orientation = metadata.orientation ?? 1;
  const swapped = orientation >= 5 && orientation <= 8;
  const width = swapped ? metadata.height : metadata.width;
  const height = swapped ? metadata.width : metadata.height;

  // sharp 默认剥离全部元数据；不调用 withMetadata。.rotate() 先应用 EXIF 方向。
  const rotated = sharp(source).rotate();
  const encoded =
    metadata.format === "png"
      ? { buffer: await rotated.clone().png().toBuffer(), ext: "png", mime: "image/png" }
      : metadata.format === "webp"
        ? {
            buffer: await rotated.clone().webp({ quality: 90 }).toBuffer(),
            ext: "webp",
            mime: "image/webp",
          }
        : {
            buffer: await rotated.clone().jpeg({ quality: 90, mozjpeg: true }).toBuffer(),
            ext: "jpg",
            mime: "image/jpeg",
          };

  const root = path.join(outputDir, mediaId);
  await mkdir(root, { recursive: true });
  const originalPath = `original.${encoded.ext}`;
  await writeFile(path.join(root, originalPath), encoded.buffer);

  const variants: Record<string, Record<string, { path: string; bytes: number }>> = {};
  for (const size of SIZES) {
    if (size > width) continue;
    variants[String(size)] = {};
    for (const format of FORMATS) {
      const buffer =
        format === "avif"
          ? await sharp(source).rotate().resize({ width: size, withoutEnlargement: true }).avif({ quality: 60 }).toBuffer()
          : await sharp(source).rotate().resize({ width: size, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
      const name = `${size}.${format}`;
      await writeFile(path.join(root, name), buffer);
      variants[String(size)][format] = { path: `${mediaId}/${name}`, bytes: buffer.length };
    }
  }

  const manifest = {
    id: mediaId,
    storage_path: `${mediaId}/${originalPath}`,
    mime_type: encoded.mime,
    width,
    height,
    original_bytes: encoded.buffer.length,
    variants,
    exif_stripped: true,
  };

  await writeFile(path.join(root, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(JSON.stringify(manifest, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
