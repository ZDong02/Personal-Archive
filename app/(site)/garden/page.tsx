import type { Metadata } from "next";
import { GardenIndex, type GardenSort } from "@/components/sections/garden-index";
import { demoGarden } from "@/fixtures";

export const metadata: Metadata = {
  title: "花园",
};

interface GardenPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * GARDEN 索引页（6.6）：数据查找、?q / ?sort / ?topic 校验与筛选排序在此完成，
 * 版式由 GardenIndex 组装。排序默认最近更新，可按创建时间；未知 topic 视为未筛选。
 */
export default async function GardenPage({ searchParams }: GardenPageProps) {
  const params = await searchParams;
  const query = (firstValue(params.q) ?? "").trim();
  const sort: GardenSort = firstValue(params.sort) === "created" ? "created" : "updated";
  const requestedTopic = firstValue(params.topic);
  const activeTopic = demoGarden.topics.find((topic) => topic.slug === requestedTopic);
  const needle = query.toLowerCase();

  const notes = demoGarden.notes
    .filter((note) => (activeTopic ? note.topic === activeTopic.name : true))
    .filter((note) => {
      if (!needle) return true;
      return [note.title, note.topic, ...note.content].some((text) =>
        text.toLowerCase().includes(needle),
      );
    })
    .sort((a, b) =>
      sort === "created"
        ? b.created.localeCompare(a.created)
        : b.updated.localeCompare(a.updated),
    );

  return (
    <GardenIndex
      notes={notes}
      topics={demoGarden.topics}
      totalCount={demoGarden.notes.length}
      query={query}
      sort={sort}
      topicSlug={activeTopic?.slug}
    />
  );
}
