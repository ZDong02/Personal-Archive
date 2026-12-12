import { TextLink } from "@/components/primitives/button";
import { PageHeader } from "@/components/primitives/page-header";
import { GardenTopics } from "@/components/sections/garden-topics";
import { loadGardenIndex } from "@/lib/content/data";

/** GARDEN TOPICS 页（6.6）：主题行式横条，点击返回索引并应用 ?topic= 筛选。 */
export default async function GardenTopicsPage() {
  const garden = await loadGardenIndex();

  return (
    <>
      <PageHeader
        label="GARDEN · TOPICS"
        title="主题"
        description="花园按主题生长：写作、摄影、习惯与工具。每个主题下都是还没长成文章的片段。"
        meta={
          <div className="flex flex-wrap items-center gap-6">
            <span className="tnum">
              {garden.topics.length}个主题 · {garden.notes.length}篇笔记
            </span>
            <TextLink href="/garden">返回花园</TextLink>
          </div>
        }
        variant="list"
      />
      <GardenTopics topics={garden.topics} />
    </>
  );
}
