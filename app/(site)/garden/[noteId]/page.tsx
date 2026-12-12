import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GardenNote, type GardenRelatedLink } from "@/components/sections/garden-note";
import { loadGardenIndex } from "@/lib/content/data";
import type { CollectionCategory } from "@/lib/content/types";

interface GardenNotePageProps {
  params: Promise<{ noteId: string }>;
}

function relatedHref(type: "journal" | "collection", id: string, category?: CollectionCategory): string {
  if (type === "journal") {
    return `/journal/${id}`;
  }
  return category ? `/collection/${category.toLowerCase()}/${id}` : "/collection";
}

export async function generateMetadata({ params }: GardenNotePageProps): Promise<Metadata> {
  const { noteId } = await params;
  const garden = await loadGardenIndex();
  const note = garden.notes.find((entry) => entry.id === noteId);
  return { title: note ? note.title : "笔记不存在" };
}

/** GARDEN 笔记详情（6.6）：未知 noteId 返回 404；关联主题与收藏路由在此解析。 */
export default async function GardenNotePage({ params }: GardenNotePageProps) {
  const { noteId } = await params;
  const garden = await loadGardenIndex();
  const note = garden.notes.find((entry) => entry.id === noteId);
  if (!note) {
    notFound();
  }

  const topic = garden.topics.find((entry) => entry.name === note.topic);
  const relatedLinks: GardenRelatedLink[] = note.related.map((item) => ({
    type: item.type,
    title: item.title,
    href: relatedHref(item.type, item.id, item.category),
  }));

  return <GardenNote note={note} topicSlug={topic?.slug} relatedLinks={relatedLinks} />;
}
