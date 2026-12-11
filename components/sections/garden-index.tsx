import Link from "next/link";
import { TextLink } from "@/components/primitives/button";
import { EmptyState } from "@/components/primitives/empty-state";
import { Label } from "@/components/primitives/label";
import { Row, RowList } from "@/components/primitives/row-list";
import { SearchForm } from "@/components/primitives/search-form";
import type { GardenNoteDetail, GardenTopic } from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";

export type GardenSort = "updated" | "created";

const SORT_OPTIONS: ReadonlyArray<{ value: GardenSort; label: string }> = [
  { value: "updated", label: "最近更新" },
  { value: "created", label: "创建时间" },
];

interface GardenIndexProps {
  notes: GardenNoteDetail[];
  topics: GardenTopic[];
  totalCount: number;
  query: string;
  sort: GardenSort;
  topicSlug?: string;
}

/**
 * GARDEN 索引（6.6）。
 * 构图：通栏标题区 + 4/8 双栏。左侧 4 栏主题列表在 ≥lg 粘性（top: 96px），
 * <lg 取消粘性，主题单列置于笔记流上方（14.2）。右侧 8 栏是行式笔记流，
 * 不是文章卡片：标题 + 首行 + 更新时间 + 反向链接数，逐行 hairline，行高 88–120px。
 * 首屏区块使用 .section-screen（min-height: 72dvh）；标题紧凑，首屏内至少 3 条笔记可见。
 * 区块间距只使用 96px 一档（mt-24）；搜索与排序为文字控件，不设筛选侧栏与标签云。
 */
export function GardenIndex({
  notes,
  topics,
  totalCount,
  query,
  sort,
  topicSlug,
}: GardenIndexProps) {
  const hrefFor = (next: { sort?: GardenSort; topic?: string | null }) => {
    const params = new URLSearchParams();
    const nextSort = next.sort ?? sort;
    const nextTopic = next.topic === undefined ? topicSlug : next.topic ?? undefined;
    if (query) params.set("q", query);
    params.set("sort", nextSort);
    if (nextTopic) params.set("topic", nextTopic);
    return `/garden?${params.toString()}`;
  };

  return (
    <section aria-labelledby="garden-title" className="page-container section-screen">
      <header className="grid-editorial items-end">
        <div className="col-span-4 md:col-span-8 lg:col-span-8">
          <Label className="text-ink-muted">GARDEN</Label>
          <h1 id="garden-title" className="mt-3 font-display text-h1 text-ink">
            花园笔记
          </h1>
          <p className="measure mt-4 text-small text-ink-muted">
            想法不急着成篇，先在这里登记、连接，慢慢生长。
          </p>
        </div>
        <p className="col-span-4 mt-6 text-small text-ink-muted md:col-span-8 lg:col-span-4 lg:mt-0 lg:text-right">
          <span className="tnum">{totalCount}</span>篇笔记 ·{" "}
          <span className="tnum">{topics.length}</span>个主题
        </p>
      </header>

      <div className="mt-24 grid-editorial items-start">
        <aside
          aria-labelledby="garden-topics-title"
          className="col-span-4 md:col-span-3 lg:sticky lg:top-24 lg:col-span-4 lg:self-start"
        >
          <div className="flex items-baseline justify-between gap-4">
            <Label as="h2" zh id="garden-topics-title" className="text-ink-muted">
              主题
            </Label>
            <Link
              href="/garden/topics"
              className="inline-flex min-h-11 items-center text-small text-ink-muted underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
            >
              全部主题
            </Link>
          </div>

          <nav aria-label="按主题筛选">
            <ul className="mt-2 border-t border-rule">
              <li className="border-b border-rule">
                <Link
                  href={hrefFor({ topic: null })}
                  aria-current={topicSlug ? undefined : "true"}
                  className={cn(
                    "row-link flex min-h-11 items-center justify-between gap-4 py-2 text-small transition-colors",
                    topicSlug ? "text-ink-muted hover:text-ink" : "text-ink",
                  )}
                >
                  <span
                    className={cn(
                      "truncate",
                      !topicSlug && "underline decoration-1 underline-offset-4",
                    )}
                  >
                    全部笔记
                  </span>
                  <span className="tnum">{totalCount}</span>
                </Link>
              </li>
              {topics.map((topic) => {
                const active = topic.slug === topicSlug;
                return (
                  <li key={topic.slug} className="border-b border-rule">
                    <Link
                      href={hrefFor({ topic: topic.slug })}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "row-link flex min-h-11 items-center justify-between gap-4 py-2 text-small transition-colors",
                        active ? "text-ink" : "text-ink-muted hover:text-ink",
                      )}
                    >
                      <span
                        className={cn(
                          "truncate",
                          active && "underline decoration-1 underline-offset-4",
                        )}
                      >
                        {topic.name}
                      </span>
                      <span className="tnum">{topic.noteCount}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <div className="col-span-4 mt-12 md:col-span-5 md:mt-0 lg:col-span-8">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SearchForm
              action="/garden"
              defaultValue={query}
              placeholderLabel="搜索笔记"
              id="garden-search"
              preserve={{ sort, topic: topicSlug }}
            />
            <nav aria-label="排序方式">
              <ul className="flex items-center gap-6">
                {SORT_OPTIONS.map((option) => {
                  const active = option.value === sort;
                  return (
                    <li key={option.value}>
                      <Link
                        href={hrefFor({ sort: option.value })}
                        aria-current={active ? "true" : undefined}
                        className={cn(
                          "inline-flex min-h-11 items-center text-small transition-colors",
                          active
                            ? "text-ink underline decoration-1 underline-offset-4"
                            : "text-ink-muted hover:text-ink",
                        )}
                      >
                        {option.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {notes.length > 0 ? (
            <RowList className="mt-8">
              {notes.map((note) => (
                <Row key={note.id}>
                  <Link
                    href={`/garden/${note.id}`}
                    className="row-link flex flex-col gap-2 px-4 py-6 md:flex-row md:items-baseline md:justify-between md:gap-x-8 md:px-0"
                  >
                    <div className="min-w-0 md:flex-1">
                      <h3 className="row-title truncate text-h3 text-ink">{note.title}</h3>
                      <p className="mt-2 line-clamp-1 text-small text-ink-muted">
                        {note.content[0]}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-baseline gap-6 text-small text-ink-muted">
                      <span className="tnum">{note.updated}</span>
                      <span>{note.backlinks.length}条反向链接</span>
                    </div>
                  </Link>
                </Row>
              ))}
            </RowList>
          ) : (
            <div className="mt-8">
              {totalCount === 0 ? (
                <EmptyState title="花园还没有笔记" description="记下第一个想法" />
              ) : (
                <EmptyState
                  title="没有找到笔记"
                  description="换一个关键词或主题，再试一次"
                  action={<TextLink href="/garden">清除筛选</TextLink>}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
