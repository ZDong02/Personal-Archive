import { notFound } from "next/navigation";
import {
  COLLECTION_CATEGORY_TITLES,
  CollectionList,
  parseCollectionSort,
  type CollectionSort,
} from "@/components/sections/collection-list";
import { loadCollectionIndex } from "@/lib/content/data";
import { categoryFromSlug } from "@/lib/content/constants";
import type { CollectionItem } from "@/lib/content/types";

interface CollectionCategoryPageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function matchesQuery(item: CollectionItem, query: string): boolean {
  const haystack = [item.title, item.originalTitle, item.creator, item.genre, ...item.tags]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function sortItems(items: CollectionItem[], sort: CollectionSort): CollectionItem[] {
  return [...items].sort((a, b) => {
    if (sort === "year") {
      return b.releaseYear - a.releaseYear || a.title.localeCompare(b.title, "zh-Hans-CN");
    }
    if (sort === "title") {
      return a.title.localeCompare(b.title, "zh-Hans-CN");
    }
    return (
      b.collectedAt.localeCompare(a.collectedAt) || a.title.localeCompare(b.title, "zh-Hans-CN")
    );
  });
}

export async function generateMetadata({
  params,
}: CollectionCategoryPageProps) {
  const { category } = await params;
  const key = categoryFromSlug(category);

  if (!key) {
    return { title: "收藏" };
  }

  return { title: `${COLLECTION_CATEGORY_TITLES[key]}收藏` };
}

/**
 * COLLECTION 分类页（6.5）：collections 表驱动（fixtures 仅未配置时降级）。
 * 校验 slug，按 q 搜索、按收藏日期/发布年份/标题排序。未知分类返回 404。
 */
export default async function CollectionCategoryPage({
  params,
  searchParams,
}: CollectionCategoryPageProps) {
  const { category } = await params;
  const key = categoryFromSlug(category);

  if (!key) notFound();

  const raw = await searchParams;
  const query = firstParam(raw.q).trim();
  const sort = parseCollectionSort(firstParam(raw.sort));

  const index = await loadCollectionIndex();
  const categoryItems = index.items.filter((item) => item.category === key);
  const filtered = query
    ? categoryItems.filter((item) => matchesQuery(item, query))
    : categoryItems;
  const items = sortItems(filtered, sort);

  return (
    <CollectionList
      category={key}
      items={items}
      total={categoryItems.length}
      query={query}
      sort={sort}
    />
  );
}
