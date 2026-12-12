import { FilterLinks } from "@/components/primitives/filter-links";
import { Label } from "@/components/primitives/label";

interface GalleryFiltersProps {
  categories: string[];
  months: string[];
  category?: string;
  month?: string;
}

function hrefFor(nextCategory: string | undefined, nextMonth: string | undefined) {
  const params = new URLSearchParams();
  if (nextCategory) params.set("category", nextCategory);
  if (nextMonth) params.set("month", nextMonth);
  const query = params.toString();
  return query ? `/gallery?${query}` : "/gallery";
}

/** 分类与日期筛选：标题区右侧的文字标签行，不使用下拉与侧栏（6.4）。 */
export function GalleryFilters({ categories, months, category, month }: GalleryFiltersProps) {
  return (
    <div className="flex flex-col gap-4">
      {categories.length > 0 ? (
        <div>
          <Label className="text-ink-muted">CATEGORY</Label>
          <div className="mt-2">
            <FilterLinks
              label="按分类筛选"
              items={[
                {
                  label: "全部",
                  href: hrefFor(undefined, month),
                  active: !category,
                },
                ...categories.map((item) => ({
                  label: item,
                  href: hrefFor(item, month),
                  active: item === category,
                })),
              ]}
            />
          </div>
        </div>
      ) : null}
      <div>
        <Label className="text-ink-muted">DATE</Label>
        <div className="mt-2">
          <FilterLinks
            label="按日期筛选"
            items={[
              {
                label: "全部",
                href: hrefFor(category, undefined),
                active: !month,
              },
              ...months.map((item) => ({
                label: item,
                href: hrefFor(category, item),
                active: item === month,
              })),
            ]}
          />
        </div>
      </div>
    </div>
  );
}
