import type { Metadata } from "next";
import { TextLink } from "@/components/primitives/button";
import { PageHeader } from "@/components/primitives/page-header";
import { GardenTopics } from "@/components/sections/garden-topics";
import { demoGarden } from "@/fixtures";

export const metadata: Metadata = {
  title: "花园主题",
};

/** GARDEN TOPICS 页（6.6）：主题行式横条，点击返回索引并应用 ?topic= 筛选。 */
export default function GardenTopicsPage() {
  return (
    <>
      <PageHeader
        label="GARDEN · TOPICS"
        title="主题"
        description="花园按主题生长：写作、摄影、习惯与工具。每个主题下都是还没长成文章的片段。"
        meta={
          <div className="flex flex-wrap items-center gap-6">
            <span className="tnum">
              {demoGarden.topics.length}个主题 · {demoGarden.notes.length}篇笔记
            </span>
            <TextLink href="/garden">返回花园</TextLink>
          </div>
        }
        variant="list"
      />
      <GardenTopics topics={demoGarden.topics} />
    </>
  );
}
