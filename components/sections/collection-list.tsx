import Image from "next/image";
import Link from "next/link";
import { FilterLinks, type FilterItem } from "@/components/primitives/filter-links";
import { Label } from "@/components/primitives/label";
import { PageHeader } from "@/components/primitives/page-header";
import { Row, RowList } from "@/components/primitives/row-list";
import { SearchForm } from "@/components/primitives/search-form";
import { COLLECTION_CATEGORIES, categoryInfo } from "@/lib/content/constants";
import type { CollectionCategory, CollectionItem } from "@/lib/content/types";

export const COLLECTION_CATEGORY_TITLES: Record<CollectionCategory, string> = {
  MOVIES: "电影",
  MUSIC: "音乐",
  BOOKS: "书籍",
  ART: "艺术与设计",
};

const CATEGORY_DESCRIPTIONS: Record<CollectionCategory, string> = {
  MOVIES: "看过的电影，与重看时留下的想法。",
  MUSIC: "反复播放的唱片、专辑与声音。",
  BOOKS: "读过的书，与重读时的批注。",
  ART: "摄影集、画册与展览目录。",
};

export type CollectionSort = "collected" | "year" | "title";

const SORT_OPTIONS: ReadonlyArray<{ key: CollectionSort; label: string }> = [
  { key: "collected", label: "收藏日期" },
  { key: "year", label: "发布年份" },
  { key: "title", label: "标题" },
];

export function parseCollectionSort(value: string | undefined): CollectionSort {
  return SORT_OPTIONS.some((option) => option.key === value)
    ? (value as CollectionSort)
    : "collected";
}

function sortHref(basePath: string, sort: CollectionSort, query: string) {
  const params = new URLSearchParams();
  params.set("sort", sort);
  if (query) params.set("q", query);
  return `${basePath}?${params.toString()}`;
}

interface CollectionListProps {
  category: CollectionCategory;
  items: CollectionItem[];
  total: number;
  query: string;
  sort: CollectionSort;
}

/**
 * COLLECTION 分类页（6.5）：PageHeader 240–280px + 分类文字链接行 + 搜索/排序 +
 * L6 行式列表。行式缩略图为 2:3 封面（EX-5），宽 120px（≥lg）/ 96px（<lg）。
 * 区块间距只用 96 / 128 两档；分类页在此组件内不产生第三档。
 */
export function CollectionList({ category, items, total, query, sort }: CollectionListProps) {
  const info = categoryInfo(category);
  const title = COLLECTION_CATEGORY_TITLES[category];
  const basePath = `/collection/${info.slug}`;

  const categoryLinks: FilterItem[] = COLLECTION_CATEGORIES.map((entry) => ({
    label: entry.label,
    href: `/collection/${entry.slug}`,
    active: entry.key === category,
  }));

  return (
    <section aria-label={`${title}收藏`}>
      <PageHeader
        variant="list"
        label="COLLECTION"
        title={title}
        description={CATEGORY_DESCRIPTIONS[category]}
      />

      <div className="page-container">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6 border-b border-rule pb-4">
          {/* 当前分类：ink + 2px 下划线（6.5）；FilterLinks 自带 1px，此处按 2px 覆盖。 */}
          <div className="[&_[aria-current=page]]:decoration-2">
            <FilterLinks items={categoryLinks} label="收藏分类" />
          </div>
          {/* 320px 视口下 240px 输入框 + 按钮放不下时按钮换行，避免横向溢出（14.3）。 */}
          <div className="[&_form]:flex-wrap">
            <SearchForm
              action={basePath}
              defaultValue={query}
              placeholderLabel={`搜索${title}收藏`}
              id="collection-search"
              preserve={{ sort }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <Label className="text-ink-muted">SORT</Label>
            <ul aria-label="排序方式" className="flex flex-wrap items-baseline gap-4">
              {SORT_OPTIONS.map((option) =>
                option.key === sort ? (
                  <li key={option.key}>
                    <span
                      aria-current="true"
                      className="inline-flex min-h-11 items-center text-small text-ink underline decoration-1 underline-offset-4"
                    >
                      {option.label}
                    </span>
                  </li>
                ) : (
                  <li key={option.key}>
                    <Link
                      href={sortHref(basePath, option.key, query)}
                      className="inline-flex min-h-11 items-center text-small text-ink-muted transition-colors hover:text-ink"
                    >
                      {option.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>
          <span className="text-small text-ink-muted tnum">{items.length}&nbsp;件</span>
        </div>
      </div>

      <div className="page-container mt-4">
        {/* 行标题为 h3（4.7.5）；补一个隐藏 h2，避免 h1 → h3 跳级（16.4）。 */}
        <h2 className="sr-only">收藏条目</h2>
        {items.length > 0 ? (
          <RowList>
            {items.map((item) => (
              <CollectionRow key={item.id} item={item} />
            ))}
          </RowList>
        ) : (
          <div className="border-t border-rule py-16">
            {total === 0 ? (
              <p className="text-small text-ink-muted">这个分类还没有条目 · 添加第一条</p>
            ) : (
              <p className="text-small text-ink-muted">
                没有找到匹配的条目 · 换个关键词，或
                <Link
                  href={basePath}
                  className="text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
                >
                  清除搜索
                </Link>
                。
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function CollectionRow({ item }: { item: CollectionItem }) {
  const href = `/collection/${categoryInfo(item.category).slug}/${item.id}`;

  return (
    <Row>
      <Link href={href} className="row-link flex gap-4 px-4 py-6 md:gap-6 md:px-0">
        {/* exception: EX-5 */}
        <div className="archive-plate relative aspect-[2/3] w-24 shrink-0 lg:w-30">
          {item.cover ? (
            <Image
              src={item.cover.src}
              alt={item.cover.alt}
              width={item.cover.width}
              height={item.cover.height}
              sizes="(min-width: 1024px) 120px, 96px"
              loading="lazy"
              unoptimized={item.cover.unoptimized}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <span className="plate-mark text-label uppercase">COVER</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="row-title truncate text-h3 text-ink">{item.title}</h3>
          <p className="mt-2 text-small text-ink-muted md:hidden">
            {item.creator} · <span className="tnum">{item.releaseYear}</span>
          </p>
          <p className="mt-2 text-small text-ink-muted">
            收藏于 <span className="tnum">{item.collectedAt}</span>
          </p>
        </div>

        <div className="hidden shrink-0 text-right text-small text-ink-muted md:block">
          <span>{item.creator}</span>
          <span className="ml-2 tnum">{item.releaseYear}</span>
        </div>
      </Link>
    </Row>
  );
}
