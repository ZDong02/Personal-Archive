import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/primitives/empty-state";
import { Label } from "@/components/primitives/label";
import { Row, RowList } from "@/components/primitives/row-list";
import { categoryInfo } from "@/lib/content/constants";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Collection Manager",
};

interface CollectionRow {
  id: string;
  title: string;
  category: "MOVIES" | "MUSIC" | "BOOKS" | "ART";
  creator: string;
  release_year: number | null;
  rating: number | null;
  collected_at: string;
}

async function loadCollections(): Promise<CollectionRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("collections")
      .select("id, title, category, creator, release_year, rating, collected_at")
      .order("collected_at", { ascending: false });
    return (data ?? []) as CollectionRow[];
  } catch {
    return [];
  }
}

/** COLLECTION MANAGER（9.7）：按收藏日期倒序的行式列表；详情入口回到前台。 */
export default async function AdminCollectionsPage() {
  const collections = await loadCollections();

  return (
    <div className="page-container pb-24 pt-12">
      <Label className="text-ink-muted">COLLECTION MANAGER</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">收藏管理</h1>
      <p className="mt-3 text-small text-ink-muted tnum">{collections.length} 条收藏</p>

      {collections.length > 0 ? (
        <RowList className="mt-12">
          {collections.map((item) => (
            <Row key={item.id}>
              <div className="grid grid-cols-4 items-baseline gap-4 py-4 text-small lg:grid-cols-12">
                <div className="col-span-3 min-w-0 lg:col-span-5">
                  <p className="truncate text-ink">{item.title}</p>
                  <p className="mt-1 text-ink-muted lg:hidden">
                    {categoryInfo(item.category).label} · {item.creator}
                  </p>
                </div>
                <span className="hidden text-ink-muted lg:col-span-2 lg:block">
                  {categoryInfo(item.category).label}
                </span>
                <span className="hidden text-ink-muted lg:col-span-2 lg:block">{item.creator}</span>
                <span className="hidden text-ink-muted tnum lg:col-span-2 lg:block">
                  {item.release_year ?? "—"} · {item.rating ?? "—"}
                </span>
                <div className="col-span-1 text-right lg:col-span-1">
                  <Link
                    href={`/collection/${categoryInfo(item.category).slug}/${item.id}`}
                    className="inline-flex min-h-11 items-center text-small text-accent-text underline decoration-1 underline-offset-4"
                  >
                    查看
                  </Link>
                </div>
              </div>
            </Row>
          ))}
        </RowList>
      ) : (
        <div className="mt-12 border-t border-rule pt-6">
          <EmptyState title="还没有收藏" description="收藏会显示在这里" />
        </div>
      )}
    </div>
  );
}
