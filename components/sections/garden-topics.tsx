import Link from "next/link";
import { EmptyState } from "@/components/primitives/empty-state";
import { Row, RowList } from "@/components/primitives/row-list";
import type { GardenTopic } from "@/lib/content/types";

/**
 * GARDEN TOPICS（6.6 / L8：3 / 9）。
 * 通栏横条：左侧 3 栏主题名，右侧 9 栏说明与元信息（笔记数、最近更新）。
 * 整行链接到 /garden?topic=slug，筛选在索引页生效；行间 hairline，禁止卡片与标签云。
 */
export function GardenTopics({ topics }: { topics: GardenTopic[] }) {
  if (topics.length === 0) {
    return (
      <div className="page-container mt-12">
        <h2 className="sr-only">主题列表</h2>
        <EmptyState title="还没有主题" description="写下第一篇笔记时会一并建立主题" />
      </div>
    );
  }

  return (
    <div className="page-container mt-12">
      <h2 className="sr-only">主题列表</h2>
      <RowList>
        {topics.map((topic) => (
          <Row key={topic.slug}>
            <Link
              href={`/garden?topic=${topic.slug}`}
              className="row-link grid gap-3 px-4 py-6 md:px-0 lg:grid-cols-12 lg:items-baseline lg:gap-8"
            >
              <h2 className="text-h3 text-ink lg:col-span-3">{topic.name}</h2>
              <div className="lg:col-span-9">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <p className="measure text-small text-ink-muted">{topic.description}</p>
                  <p className="flex shrink-0 items-baseline gap-6 text-small text-ink-muted">
                    <span className="tnum">{topic.noteCount}篇笔记</span>
                    <span className="tnum">{topic.updated}</span>
                  </p>
                </div>
              </div>
            </Link>
          </Row>
        ))}
      </RowList>
    </div>
  );
}
