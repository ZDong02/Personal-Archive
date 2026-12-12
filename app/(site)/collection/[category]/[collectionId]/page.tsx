import { notFound } from "next/navigation";
import { CollectionDetail } from "@/components/sections/collection-detail";
import { loadCollectionIndex } from "@/lib/content/data";
import { categoryFromSlug } from "@/lib/content/constants";
import type { CollectionItem } from "@/lib/content/types";

interface CollectionDetailPageProps {
  params: Promise<{ category: string; collectionId: string }>;
}

async function findItem(categorySlug: string, collectionId: string): Promise<CollectionItem | undefined> {
  const key = categoryFromSlug(categorySlug);
  if (!key) return undefined;
  const index = await loadCollectionIndex();
  return index.items.find((item) => item.id === collectionId && item.category === key);
}

export async function generateMetadata({
  params,
}: CollectionDetailPageProps) {
  const { category, collectionId } = await params;
  const item = await findItem(category, collectionId);

  if (!item) {
    return { title: "收藏" };
  }

  return { title: item.title, description: item.description };
}

/** COLLECTION 详情页（6.5）：校验分类与条目 id，未知路由返回 404。 */
export default async function CollectionDetailPage({ params }: CollectionDetailPageProps) {
  const { category, collectionId } = await params;
  const item = await findItem(category, collectionId);

  if (!item) notFound();

  return <CollectionDetail item={item} />;
}
