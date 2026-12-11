import type { Metadata } from "next";
import Image from "next/image";
import { AdminInput } from "@/components/primitives/admin-input";
import { Button } from "@/components/primitives/button";
import { EmptyState } from "@/components/primitives/empty-state";
import { Field } from "@/components/primitives/field";
import { Label } from "@/components/primitives/label";
import { SearchForm } from "@/components/primitives/search-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";
import { uploadMediaAction } from "./actions";

export const metadata: Metadata = {
  title: "Media Library",
};

interface MediaRow {
  id: string;
  file_name: string;
  width: number;
  height: number;
  original_bytes: number;
  alt_text: string;
  variants: Record<string, unknown>;
  exif_stripped: boolean;
  created_at: string;
}

async function loadMedia(query: string): Promise<MediaRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("media")
      .select("id, file_name, width, height, original_bytes, alt_text, variants, exif_stripped, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    const rows = (data ?? []) as MediaRow[];
    if (!query) return rows;
    const needle = query.toLowerCase();
    return rows.filter(
      (row) => row.file_name.toLowerCase().includes(needle) || row.alt_text.toLowerCase().includes(needle),
    );
  } catch {
    return [];
  }
}

/** MEDIA LIBRARY（9.6）：紧凑网格（仅后台，EX-6）+ 上传；缩略图 1:1 裁切。 */
export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  const searchTerm = typeof query.q === "string" ? query.q : "";
  const media = await loadMedia(searchTerm);

  return (
    <div className="page-container pb-24 pt-12">
      <Label className="text-ink-muted">MEDIA LIBRARY</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">媒体库</h1>

      {query.error ? (
        <p role="alert" className="mt-6 border-l-2 border-accent-text pl-3 text-small text-accent-text">
          {query.error}
        </p>
      ) : null}
      {query.saved ? (
        <p role="status" className="mt-6 border-l-2 border-rule-strong pl-3 text-small text-ink">
          上传完成，变体与 EXIF 状态已记录。
        </p>
      ) : null}

      <form
        action={uploadMediaAction}
        className="mt-12 flex flex-col gap-4 border border-dashed border-rule-strong p-6"
      >
        <label htmlFor="media-file" className="flex h-50 flex-col items-center justify-center gap-2 text-small text-ink-muted">
          <span>选择图片上传</span>
          <span className="text-label uppercase">JPEG / PNG / WEBP · ≤20MB</span>
          <input
            id="media-file"
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            className="max-w-full text-small"
          />
        </label>
        <Field id="media-alt" label="alt 文本" hint="1–60 字，描述图像内容" required>
          <AdminInput id="media-alt" name="alt" maxLength={60} required />
        </Field>
        <div>
          <Button type="submit">上传</Button>
        </div>
      </form>

      <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
        <p className="text-small text-ink-muted tnum">{media.length} 个文件</p>
        <SearchForm
          action="/admin/media"
          defaultValue={searchTerm || undefined}
          placeholderLabel="搜索文件名或 alt"
          id="media-search"
        />
      </div>

      {media.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {media.map((item) => (
            <figure key={item.id}>
              <div className="archive-plate relative aspect-[1/1] w-full">
                {/* EX-6：后台媒体库 1:1 缩略图裁切；原图与详情不改。 */}
                <Image
                  src={`/media/${item.id}?variant=480&format=webp`}
                  alt={item.alt_text}
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 22vw, (min-width: 768px) 45vw, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2 text-small text-ink-muted">
                <span className="block truncate text-ink">{item.file_name}</span>
                <span className="tnum">
                  {item.width}×{item.height} · {Math.round(item.original_bytes / 1024)} KB
                </span>
                <span className="block tnum">
                  变体 {Object.keys(item.variants).length} 档 · EXIF {item.exif_stripped ? "已剥离" : "未处理"}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="mt-6 border-t border-rule pt-6">
          <EmptyState title="还没有图片" description="上传第一张照片开始建立媒体库" />
        </div>
      )}
    </div>
  );
}
