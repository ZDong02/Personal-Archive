import { JournalList } from "@/components/sections/journal-list";
import { loadJournalIndex } from "@/lib/content/data";

type JournalSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/**
 * JOURNAL 列表（6.3）。
 * 数据：Supabase 数据层（fixtures 仅未配置时降级）；可见性由 RLS 决定（ACTIVE 只见 published）。
 * 筛选：?category=（分类）与 ?q=（标题/摘要，服务端过滤）。
 */
export default async function JournalPage({
  searchParams,
}: {
  searchParams: JournalSearchParams;
}) {
  const query = await searchParams;
  const index = await loadJournalIndex();

  const requestedCategory = firstValue(query.category);
  const activeCategory =
    requestedCategory && index.categories.includes(requestedCategory)
      ? requestedCategory
      : undefined;
  const requestedTag = firstValue(query.tag);
  const activeTag = requestedTag && index.tags.includes(requestedTag) ? requestedTag : undefined;
  const searchTerm = (firstValue(query.q) ?? "").trim().slice(0, 80);
  const normalized = searchTerm.toLocaleLowerCase();

  const posts = index.posts.filter((post) => {
    if (activeCategory && post.category !== activeCategory) return false;
    if (activeTag && !post.tags.includes(activeTag)) return false;
    if (!normalized) return true;
    return (
      post.title.toLocaleLowerCase().includes(normalized) ||
      post.excerpt.toLocaleLowerCase().includes(normalized)
    );
  });

  return (
    <JournalList
      posts={posts}
      total={index.posts.length}
      categories={index.categories}
      tags={index.tags}
      activeCategory={activeCategory}
      activeTag={activeTag}
      query={searchTerm}
    />
  );
}
