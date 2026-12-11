import { FilterLinks, type FilterItem } from "@/components/primitives/filter-links";
import { Label } from "@/components/primitives/label";
import { PageHeader } from "@/components/primitives/page-header";
import { RowList } from "@/components/primitives/row-list";
import { SearchForm } from "@/components/primitives/search-form";
import { TextLink } from "@/components/primitives/button";
import type { JournalEntry, JournalPost } from "@/lib/content/types";
import { JournalRow } from "./journal-row";

/**
 * JOURNAL 列表（6.3 / L6 行式）。
 * 标题区（label JOURNAL + 中文 h1 + 一行说明）→ 分类与标签文字行 + 下边框搜索
 * → 行式列表。间距只用 A（96px）一档；标题区高 240–280px，首条在 1440×900 首屏内可见。
 */

function journalHref(category: string | undefined, tag: string | undefined, query: string): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (tag) params.set("tag", tag);
  if (query) params.set("q", query);
  const suffix = params.toString();
  return suffix ? `/journal?${suffix}` : "/journal";
}

/** 列表行沿用 HOME 的 JournalRow；缩略图取本篇第一张插图，保持原始比例不裁切。 */
function toEntry(post: JournalPost): JournalEntry {
  return {
    id: post.slug,
    date: post.date,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    image: post.figures.find((figure) => figure.image)?.image,
  };
}

interface JournalListProps {
  posts: JournalPost[];
  total: number;
  categories: string[];
  tags: string[];
  activeCategory?: string;
  activeTag?: string;
  query: string;
}

export function JournalList({
  posts,
  total,
  categories,
  tags,
  activeCategory,
  activeTag,
  query,
}: JournalListProps) {
  const filters: FilterItem[] = [
    { label: "全部", href: journalHref(undefined, activeTag, query), active: !activeCategory },
    ...categories.map((category) => ({
      label: category,
      href: journalHref(category, activeTag, query),
      active: category === activeCategory,
    })),
  ];

  const tagFilters: FilterItem[] = [
    { label: "全部标签", href: journalHref(activeCategory, undefined, query), active: !activeTag },
    ...tags.map((tag) => ({
      label: tag,
      href: journalHref(activeCategory, tag, query),
      active: tag === activeTag,
    })),
  ];

  return (
    <>
      <PageHeader
        variant="list"
        label="JOURNAL"
        title="日志"
        description="按时间倒序记录的日子，关于散步、阅读与日常的停顿。"
      />

      <section aria-labelledby="journal-list-title" className="page-container mt-24">
        <h2 id="journal-list-title" className="sr-only">
          日志列表
        </h2>

        <div className="flex flex-col gap-4 border-b border-rule pb-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <FilterLinks items={filters} label="按分类筛选" />
            <SearchForm
              action="/journal"
              defaultValue={query || undefined}
              placeholderLabel="搜索日志标题或摘要"
              id="journal-search"
              preserve={{ category: activeCategory, tag: activeTag }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Label className="shrink-0 text-ink-muted">TAGS</Label>
            <FilterLinks items={tagFilters} label="按标签筛选" />
          </div>
        </div>

        {posts.length > 0 ? (
          <RowList className="mt-8">
            {posts.map((post) => (
              <JournalRow key={post.slug} entry={toEntry(post)} />
            ))}
          </RowList>
        ) : (
          <div className="mt-8 border-t border-rule py-6">
            {total === 0 ? (
              <p className="text-small text-ink-muted">还没有日志 · 写第一篇</p>
            ) : (
              <p className="text-small text-ink-muted">
                没有找到匹配的日志 ·{" "}
                <TextLink href="/journal" className="min-h-0 align-baseline">
                  清除筛选
                </TextLink>
              </p>
            )}
          </div>
        )}
      </section>
    </>
  );
}
