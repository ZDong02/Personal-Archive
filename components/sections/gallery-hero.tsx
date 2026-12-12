import Image from "next/image";
import type { ReactNode } from "react";
import { Label } from "@/components/primitives/label";
import type { GalleryPhoto } from "@/lib/content/types";

interface GalleryHeroProps {
  photo?: GalleryPhoto;
  count: number;
  dateRange: string;
  filters: ReactNode;
}

/**
 * GALLERY 首屏（6.4）：72dvh，第一张为 bleed 横图（EX-2，cover），
 * 右侧 4 栏放 label、计数与日期区间；筛选以文字标签行放在右侧。
 */
export function GalleryHero({ photo, count, dateRange, filters }: GalleryHeroProps) {
  return (
    <section
      aria-labelledby="gallery-title"
      className="section-screen page-container flex flex-col justify-end"
    >
      <div className="grid-editorial items-end">
        <div className="col-span-4 md:col-span-8 lg:col-span-8">
          <figure>
            <div className="bleed-left archive-plate relative aspect-[3/2] w-full">
              {photo?.image ? (
                <Image
                  src={photo.image.src}
                  alt={photo.image.alt}
                  fill
                  sizes="(min-width: 1024px) 66vw, 100vw"
                  preload
                  fetchPriority="high"
                  loading="eager"
                  unoptimized={photo.image.unoptimized}
                  className="object-cover"
                />
              ) : (
                <span className="plate-mark text-label uppercase">{photo?.plate ?? "PLATE"}</span>
              )}
            </div>
            {photo ? (
              <figcaption className="bleed-caption mt-3 text-small text-ink-muted">
                {photo.caption}
              </figcaption>
            ) : null}
          </figure>
        </div>

        <div className="col-span-4 md:col-span-8 lg:col-span-4">
          <Label className="text-ink-muted">GALLERY</Label>
          <h1 id="gallery-title" className="mt-3 font-display text-h1 text-ink">
            画廊
          </h1>
          <p className="mt-4 text-label uppercase text-ink-muted">{count} PHOTOGRAPHS</p>
          <p className="mt-2 text-small text-ink-muted tnum">{dateRange}</p>
          <div className="mt-6">{filters}</div>
        </div>
      </div>
    </section>
  );
}
