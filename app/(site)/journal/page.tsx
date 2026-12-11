import type { Metadata } from "next";
import { JournalList } from "@/components/sections/journal-list";
import { demoJournal } from "@/fixtures";

export const metadata: Metadata = {
  title: "日志",
};

type JournalSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/**
 * JOURNAL 列表（6.3）。
 * 取数：demoJournal；筛选：?category=（分类）与 ?q=（标题/摘要，服务端过滤）。
 * 间距只用 A（96px）一档，细节见 components/sections/journal-list.tsx。
 */
export default async function JournalPage({
  searchParams,
}: {
  searchParams: JournalSearchParams;
}) {
  const query = await searchParams;

  const requestedCategory = firstValue(query.category);
  const activeCategory =
    requestedCategory && demoJournal.categories.includes(requestedCategory)
      ? requestedCategory
      : undefined;
  const requestedTag = firstValue(query.tag);
  const activeTag = requestedTag && demoJournal.tags.includes(requestedTag) ? requestedTag : undefined;
  const searchTerm = (firstValue(query.q) ?? "").trim().slice(0, 80);
  const normalized = searchTerm.toLocaleLowerCase();

  const posts = demoJournal.posts.filter((post) => {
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
      total={demoJournal.posts.length}
      categories={demoJournal.categories}
      tags={demoJournal.tags}
      activeCategory={activeCategory}
      activeTag={activeTag}
      query={searchTerm}
    />
  );
}
