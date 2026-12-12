"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Lightbox } from "@/components/overlays/lightbox";
import type { GalleryPhoto } from "@/lib/content/types";

function distribute(photos: GalleryPhoto[], weights: number[]): GalleryPhoto[][] {
  const columns: GalleryPhoto[][] = weights.map(() => []);
  const heights = weights.map(() => 0);
  for (const photo of photos) {
    let target = 0;
    for (let index = 1; index < weights.length; index++) {
      if (heights[index] < heights[target]) target = index;
    }
    columns[target].push(photo);
    const ratio = photo.image ? photo.image.width / photo.image.height : 4 / 3;
    heights[target] += weights[target] / ratio;
  }
  return columns;
}

interface GalleryItemProps {
  photo: GalleryPhoto;
  index: number;
  sizes: string;
  onOpen: (index: number, trigger: HTMLButtonElement) => void;
}

function GalleryItem({ photo, index, sizes, onOpen }: GalleryItemProps) {
  return (
    <figure>
      <button
        type="button"
        aria-label={`查看照片：${photo.caption}`}
        onClick={(event) => onOpen(index, event.currentTarget)}
        className="gallery-item block w-full text-left"
      >
        {photo.image ? (
          <Image
            src={photo.image.src}
            alt={photo.image.alt}
            width={photo.image.width}
            height={photo.image.height}
            sizes={sizes}
            loading="lazy"
            unoptimized={photo.image.unoptimized}
            className="h-auto w-full"
          />
        ) : (
          <span aria-hidden="true" className="archive-plate block aspect-[4/3] w-full" />
        )}
      </button>
      <figcaption className="mt-3 text-small text-ink-muted">{photo.caption}</figcaption>
    </figure>
  );
}

/**
 * L7 非对称瀑布（仅 GALLERY，EX-1）：≤3 列，列宽 1 : 1.25 : 0.75，列间 32px、行间 48px。
 * 三种布局用 CSS 显隐切换，避免 hydration 后的重排；同一时刻只有一套进入无障碍树。
 */
export function GalleryFlow({ photos }: { photos: GalleryPhoto[] }) {
  const [active, setActive] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const open = (index: number, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setActive(index);
  };

  const close = () => {
    setActive(null);
    triggerRef.current?.focus();
  };

  return (
    <>
      <div className="hidden gap-8 lg:grid lg:grid-cols-[1fr_1.25fr_0.75fr]">
        {distribute(photos, [1, 1.25, 0.75]).map((column, columnIndex) => (
          <div key={columnIndex} className="flex flex-col gap-12">
            {column.map((photo) => (
              <GalleryItem
                key={`lg-${photo.id}`}
                photo={photo}
                index={photos.indexOf(photo)}
                sizes="(min-width: 1024px) 30vw, 100vw"
                onOpen={open}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="hidden gap-8 md:grid md:grid-cols-[1fr_1.25fr] lg:hidden">
        {distribute(photos, [1, 1.25]).map((column, columnIndex) => (
          <div key={columnIndex} className="flex flex-col gap-12">
            {column.map((photo) => (
              <GalleryItem
                key={`md-${photo.id}`}
                photo={photo}
                index={photos.indexOf(photo)}
                sizes="(min-width: 768px) 42vw, 100vw"
                onOpen={open}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-12 md:hidden">
        {photos.map((photo) => (
          <GalleryItem
            key={`sm-${photo.id}`}
            photo={photo}
            index={photos.indexOf(photo)}
            sizes="100vw"
            onOpen={open}
          />
        ))}
      </div>

      {active !== null ? (
        <Lightbox photos={photos} index={active} onChange={setActive} onClose={close} />
      ) : null}
    </>
  );
}
