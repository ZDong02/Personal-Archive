import { EmptyState } from "@/components/primitives/empty-state";
import { GalleryFilters } from "@/components/sections/gallery-filters";
import { GalleryFlow } from "@/components/sections/gallery-flow";
import { GalleryHero } from "@/components/sections/gallery-hero";
import { loadGalleryIndex } from "@/lib/content/data";

type GallerySearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/**
 * GALLERY（6.4 / L7，EX-1）：media 行驱动（fixtures 仅未配置时降级）。
 * 首屏 72dvh + bleed 首图；瀑布最多 3 列，列宽 1 : 1.25 : 0.75；灯箱见 16.5。
 * media 表无分类字段（D-019）：DB 模式下只有日期筛选。
 */
export default async function GalleryPage({ searchParams }: { searchParams: GallerySearchParams }) {
  const query = await searchParams;
  const gallery = await loadGalleryIndex();
  const category = firstValue(query.category);
  const month = firstValue(query.month);

  const photos = gallery.photos.filter((photo) => {
    if (category && photo.category !== category) return false;
    if (month && !photo.date.startsWith(month)) return false;
    return true;
  });

  const months = [...new Set(gallery.photos.map((photo) => photo.date.slice(0, 7)))].sort();
  const shownMonths = [...new Set(photos.map((photo) => photo.date.slice(0, 7)))].sort();
  const dateRange =
    shownMonths.length > 0 ? `${shownMonths[0]}–${shownMonths[shownMonths.length - 1]}` : "—";

  return (
    <>
      <GalleryHero
        photo={photos[0]}
        count={photos.length}
        dateRange={dateRange}
        filters={
          <GalleryFilters
            categories={gallery.categories}
            months={months}
            category={category}
            month={month}
          />
        }
      />

      <section aria-labelledby="gallery-grid-title" className="page-container mt-24">
        <h2 id="gallery-grid-title" className="sr-only">
          全部照片
        </h2>
        {photos.length > 0 ? (
          <GalleryFlow photos={photos} />
        ) : (
          <EmptyState title="还没有照片" description="前往媒体库上传第一张照片" />
        )}
      </section>
    </>
  );
}
