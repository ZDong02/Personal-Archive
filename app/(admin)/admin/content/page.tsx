import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/primitives/empty-state";
import { Label } from "@/components/primitives/label";
import { Row, RowList } from "@/components/primitives/row-list";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Content Manager",
};

interface ArticleRow {
  id: string;
  title: string;
  status: "draft" | "published";
  updated_at: string;
  category?: string;
}

async function loadArticles(): Promise<ArticleRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabase();
    const [{ data: articles }, { data: categories }, { data: links }] = await Promise.all([
      supabase
        .from("articles")
        .select("id, title, status, updated_at")
        .order("updated_at", { ascending: false }),
      supabase.from("article_categories").select("id, name"),
      supabase.from("article_category_links").select("article_id, category_id"),
    ]);

    const categoryName = new Map((categories ?? []).map((category) => [category.id, category.name]));
    const firstCategory = new Map<string, string>();
    for (const link of links ?? []) {
      if (!firstCategory.has(link.article_id) && categoryName.has(link.category_id)) {
        firstCategory.set(link.article_id, categoryName.get(link.category_id)!);
      }
    }

    return (articles ?? []).map((article) => ({
      ...article,
      status: article.status as "draft" | "published",
      category: firstCategory.get(article.id),
    }));
  } catch {
    return [];
  }
}

/** CONTENT MANAGER（9.5）：行式列表，状态用文字；进入编辑器编辑。 */
export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const articles = await loadArticles();
  const feedback = await searchParams;

  return (
    <div className="page-container pb-24 pt-12">
      <Label className="text-ink-muted">CONTENT MANAGER</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">内容管理</h1>

      {feedback.error ? (
        <p role="alert" className="mt-6 border-l-2 border-accent-text pl-3 text-small text-accent-text">
          {feedback.error}
        </p>
      ) : null}
      {feedback.saved ? (
        <p role="status" className="mt-6 border-l-2 border-rule-strong pl-3 text-small text-ink">
          已保存
        </p>
      ) : null}

      <div className="mt-8">
        <Link
          href="/admin/content/new"
          className="inline-flex min-h-11 items-center text-small text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
        >
          新建日志
        </Link>
      </div>

      {articles.length > 0 ? (
        <RowList className="mt-8">
          <Row>
            <div className="hidden grid-cols-12 gap-4 py-3 text-table-head uppercase text-ink-muted lg:grid">
              <span className="col-span-5">标题</span>
              <span className="col-span-2">状态</span>
              <span className="col-span-2">分类</span>
              <span className="col-span-2">更新日期</span>
              <span className="col-span-1 text-right">操作</span>
            </div>
          </Row>
          {articles.map((article) => (
            <Row key={article.id}>
              <div className="grid grid-cols-4 items-baseline gap-4 py-4 text-small lg:grid-cols-12">
                <div className="col-span-3 min-w-0 lg:col-span-5">
                  <p className="truncate text-ink">{article.title}</p>
                  <p className="mt-1 text-ink-muted lg:hidden">
                    {article.status === "published" ? "已发布" : "草稿"}
                    {article.category ? ` · ${article.category}` : ""}
                  </p>
                </div>
                <span className="hidden text-ink lg:col-span-2 lg:block">
                  {article.status === "published" ? "已发布" : "草稿"}
                </span>
                <span className="hidden text-ink-muted lg:col-span-2 lg:block">
                  {article.category ?? "未分类"}
                </span>
                <span className="hidden text-ink-muted tnum lg:col-span-2 lg:block">
                  {article.updated_at.slice(0, 10)}
                </span>
                <div className="col-span-1 text-right lg:col-span-1">
                  <Link
                    href={`/admin/content/${article.id}`}
                    className="inline-flex min-h-11 items-center text-small text-accent-text underline decoration-1 underline-offset-4"
                  >
                    编辑
                  </Link>
                </div>
              </div>
            </Row>
          ))}
        </RowList>
      ) : (
        <div className="mt-8 border-t border-rule pt-6">
          <EmptyState title="还没有内容" description="新建第一篇日志" />
        </div>
      )}
    </div>
  );
}
