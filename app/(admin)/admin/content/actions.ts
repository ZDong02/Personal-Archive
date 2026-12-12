"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSessionClaims, isOwner } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const articleSchema = z.object({
  title: z.string().trim().min(1, "标题不能为空").max(160),
  slug: z
    .string()
    .trim()
    .min(1, "slug 不能为空")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug 只能使用小写字母、数字与连字符"),
  excerpt: z.string().trim().max(80, "摘要不超过 80 字"),
  content: z.string(),
  status: z.enum(["draft", "published"]),
  category_id: z.string().uuid().nullable(),
});

export async function saveArticleAction(formData: FormData): Promise<void> {
  if (!isSupabaseConfigured()) redirect("/admin/content?error=config");
  const claims = await getSessionClaims();
  if (!isOwner(claims)) redirect("/admin/content?error=forbidden");

  const rawId = formData.get("id");
  const articleId = typeof rawId === "string" && rawId.length > 0 ? rawId : null;
  const backTo = `/admin/content/${articleId ?? "new"}`;

  const rawCategory = formData.get("category_id");
  const parsed = articleSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    status: formData.get("status"),
    category_id: typeof rawCategory === "string" && rawCategory.length > 0 ? rawCategory : null,
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "表单校验失败";
    redirect(`${backTo}?error=${encodeURIComponent(message)}`);
  }

  const admin = createAdminSupabase();
  const now = new Date().toISOString();

  // published_at 只在首次发布（新建即发布或 draft→published）时取 now；
  // 已发布文章的后续编辑保留原值，改一个字不会把老文章的发布时间刷成今天。
  let publishedAt: string | null = null;
  if (parsed.data.status === "published") {
    if (articleId) {
      const { data: previous } = await admin
        .from("articles")
        .select("status, published_at")
        .eq("id", articleId)
        .maybeSingle<{ status: "draft" | "published"; published_at: string | null }>();
      publishedAt =
        previous?.status === "published" && previous.published_at ? previous.published_at : now;
    } else {
      publishedAt = now;
    }
  }

  const payload = {
    title: parsed.data.title,
    slug: parsed.data.slug,
    excerpt: parsed.data.excerpt,
    content: parsed.data.content,
    status: parsed.data.status,
    published_at: publishedAt,
  };

  let savedId = articleId;
  if (articleId) {
    const { error } = await admin.from("articles").update(payload).eq("id", articleId);
    if (error) redirect(`${backTo}?error=${encodeURIComponent(error.message)}`);
  } else {
    const { data, error } = await admin
      .from("articles")
      .insert(payload)
      .select("id")
      .single();
    if (error || !data) {
      redirect(`${backTo}?error=${encodeURIComponent(error?.message ?? "保存失败")}`);
    }
    savedId = data.id as string;
  }

  if (savedId) {
    await admin.from("article_category_links").delete().eq("article_id", savedId);
    if (parsed.data.category_id) {
      await admin
        .from("article_category_links")
        .insert({ article_id: savedId, category_id: parsed.data.category_id });
    }
  }

  await admin.from("admin_audit_logs").insert({
    actor_id: claims?.sub ?? null,
    action: articleId ? "article.updated" : "article.created",
    target_type: "article",
    target_id: savedId,
    meta: { status: parsed.data.status },
  });

  revalidatePath("/admin/content");
  revalidatePath("/journal");
  // 详情页 Phase 4 切到 Supabase 数据层后需要按 slug 模式失效；当前对 fixtures 静态页无副作用。
  revalidatePath("/journal/[slug]", "page");
  redirect("/admin/content?saved=1");
}

export async function deleteArticleAction(formData: FormData): Promise<void> {
  if (!isSupabaseConfigured()) redirect("/admin/content?error=config");
  const claims = await getSessionClaims();
  if (!isOwner(claims)) redirect("/admin/content?error=forbidden");

  const id = formData.get("id");
  if (typeof id !== "string" || id.length === 0) redirect("/admin/content?error=missing");

  const confirm = formData.get("confirm");
  const target = formData.get("target");
  if (typeof confirm !== "string" || typeof target !== "string" || confirm !== target) {
    redirect(`/admin/content/${id}?error=${encodeURIComponent("输入的名称不匹配")}`);
  }

  const admin = createAdminSupabase();
  const { error } = await admin.from("articles").delete().eq("id", id);
  if (error) redirect(`/admin/content/${id}?error=${encodeURIComponent(error.message)}`);

  await admin.from("admin_audit_logs").insert({
    actor_id: claims?.sub ?? null,
    action: "article.deleted",
    target_type: "article",
    target_id: id,
    meta: {},
  });

  revalidatePath("/admin/content");
  redirect("/admin/content?saved=deleted");
}
