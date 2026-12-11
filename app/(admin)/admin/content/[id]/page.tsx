import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/admin/article-editor";
import { EmptyState } from "@/components/primitives/empty-state";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Edit Article",
};

interface ArticleRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: "draft" | "published";
}

async function loadArticle(id: string) {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createServerSupabase();
    const [{ data: article }, { data: categories }, { data: link }] = await Promise.all([
      supabase
        .from("articles")
        .select("id, title, slug, excerpt, content, status")
        .eq("id", id)
        .maybeSingle<ArticleRecord>(),
      supabase
        .from("article_categories")
        .select("id, name")
        .order("sort_order", { ascending: true }),
      supabase
        .from("article_category_links")
        .select("category_id")
        .eq("article_id", id)
        .limit(1)
        .maybeSingle(),
    ]);
    if (!article) return null;
    return {
      article: { ...article, category_id: link?.category_id ?? null },
      categories: categories ?? [],
    };
  } catch {
    return null;
  }
}

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  if (!isSupabaseConfigured()) {
    return (
      <div className="page-container pb-24 pt-12">
        <EmptyState title="后台尚未连接" description="配置 Supabase 后可编辑日志" />
      </div>
    );
  }

  const result = await loadArticle(id);
  if (!result) notFound();

  return (
    <ArticleEditor
      article={result.article}
      categories={result.categories}
      error={error}
    />
  );
}
