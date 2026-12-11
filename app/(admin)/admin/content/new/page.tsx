import type { Metadata } from "next";
import { ArticleEditor } from "@/components/admin/article-editor";
import { EmptyState } from "@/components/primitives/empty-state";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "New Article",
};

async function loadCategories() {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("article_categories")
      .select("id, name")
      .order("sort_order", { ascending: true });
    return data ?? [];
  } catch {
    return [];
  }
}

export default async function NewArticlePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="page-container pb-24 pt-12">
        <EmptyState title="后台尚未连接" description="配置 Supabase 后可新建日志" />
      </div>
    );
  }

  const categories = await loadCategories();
  const { error } = await searchParams;

  return <ArticleEditor categories={categories} error={error} />;
}
