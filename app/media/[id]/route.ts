import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VARIANTS = new Set(["480", "960", "1440", "2048"]);
const FORMATS = new Set(["avif", "webp", "orig"]);

interface MediaRow {
  storage_path: string;
  mime_type: string;
  variants: Record<string, Record<string, { path?: string }>>;
  updated_at: string;
}

function badRequest() {
  return new NextResponse("Bad Request", { status: 400 });
}

/**
 * 唯一媒体出口（12.4 / 16.3）。
 * 校验会话与状态 → 读 media.variants → service role 从私有桶取流 → 转发。
 * 参数越界返回 400，不拼接任意路径；匿名访问 302 到 /login。
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!getSupabaseConfig()) return new NextResponse("Not Found", { status: 404 });

  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return badRequest();
  }

  const url = new URL(request.url);
  const variant = url.searchParams.get("variant") ?? "1440";
  const format = url.searchParams.get("format") ?? "avif";
  if (!VARIANTS.has(variant) || !FORMATS.has(format)) return badRequest();

  const supabase = await createServerSupabase();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return NextResponse.redirect(new URL("/login", url.origin), 302);
  }

  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims as Record<string, unknown> | undefined;
  const active =
    claims?.user_role === "OWNER" ||
    (claims?.user_role === "MEMBER" && claims?.app_status === "ACTIVE");
  if (!active) return new NextResponse("Not Found", { status: 404 });

  const admin = createAdminSupabase();
  const { data: media, error: mediaError } = await admin
    .from("media")
    .select("storage_path, mime_type, variants, updated_at")
    .eq("id", id)
    .maybeSingle<MediaRow>();

  if (mediaError || !media) return new NextResponse("Not Found", { status: 404 });

  const path =
    format === "orig"
      ? media.storage_path
      : media.variants?.[variant]?.[format]?.path;

  if (!path) return new NextResponse("Not Found", { status: 404 });

  const etag = `"${id}-${variant}-${format}-${new Date(media.updated_at).getTime()}"`;
  const headers = new Headers({
    "Cache-Control": "private, max-age=3600, stale-while-revalidate=86400",
    "Content-Disposition": "inline",
    "X-Robots-Tag": "noindex",
    ETag: etag,
  });

  if (request.headers.get("if-none-match") === etag) {
    return new NextResponse(null, { status: 304, headers });
  }

  const { data: file, error: downloadError } = await admin.storage
    .from("media")
    .download(path);

  if (downloadError || !file) return new NextResponse("Not Found", { status: 404 });

  const buffer = await file.arrayBuffer();
  headers.set(
    "Content-Type",
    format === "avif" ? "image/avif" : format === "webp" ? "image/webp" : media.mime_type,
  );
  headers.set("Content-Length", String(buffer.byteLength));

  return new NextResponse(buffer, { status: 200, headers });
}
