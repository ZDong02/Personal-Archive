import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GardenNote, type GardenRelatedLink } from "@/components/sections/garden-note";
import { demoCollection, demoGarden } from "@/fixtures";
import type { GardenNoteDetail } from "@/lib/content/types";

interface GardenNotePageProps {
  params: Promise<{ noteId: string }>;
}

function findNote(noteId: string): GardenNoteDetail | undefined {
  return demoGarden.notes.find((note) => note.id === noteId);
}

export async function generateMetadata({ params }: GardenNotePageProps): Promise<Metadata> {
  const { noteId } = await params;
  const note = findNote(noteId);
  return { title: note ? note.title : "笔记不存在" };
}

function relatedHref(type: "journal" | "collection", id: string): string {
  if (type === "journal") {
    return `/journal/${id}`;
  }
  const collection = demoCollection.items.find((item) => item.id === id);
  return collection
    ? `/collection/${collection.category.toLowerCase()}/${collection.id}`
    : "/collection";
}

/** GARDEN 笔记详情（6.6）：未知 noteId 返回 404；关联主题与收藏路由在此解析。 */
export default async function GardenNotePage({ params }: GardenNotePageProps) {
  const { noteId } = await params;
  const note = findNote(noteId);
  if (!note) {
    notFound();
  }

  const topic = demoGarden.topics.find((entry) => entry.name === note.topic);
  const relatedLinks: GardenRelatedLink[] = note.related.map((item) => ({
    type: item.type,
    title: item.title,
    href: relatedHref(item.type, item.id),
  }));

  return <GardenNote note={note} topicSlug={topic?.slug} relatedLinks={relatedLinks} />;
}
