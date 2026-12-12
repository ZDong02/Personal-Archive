"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { GalleryPhoto } from "@/lib/content/types";

interface LightboxProps {
  photos: GalleryPhoto[];
  index: number;
  onClose: () => void;
  onChange: (index: number) => void;
}

/**
 * 灯箱（16.5）：role=dialog / aria-modal，焦点顺序 关闭 → 上一张 → 下一张 → 信息；
 * Esc 关闭，←/→ 切换，Home/End 首末张；关闭后焦点回到触发缩略图。
 */
export function Lightbox({ photos, index, onClose, onChange }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<number | null>(null);
  const photo = photos[index];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (!photo) return;
    dialogRef.current?.setAttribute("aria-label", photo.caption);
  }, [photo]);

  if (!photo) return null;

  const go = (next: number) => {
    const wrapped = (next + photos.length) % photos.length;
    onChange(wrapped);
  };

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(index - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          go(index + 1);
        } else if (event.key === "Home") {
          event.preventDefault();
          go(0);
        } else if (event.key === "End") {
          event.preventDefault();
          go(photos.length - 1);
        } else if (event.key === "Escape") {
          event.preventDefault();
          dialogRef.current?.close();
        }
      }}
      className="lightbox menu-screen fixed inset-0 m-0 max-h-none w-full max-w-none border-0 bg-ink p-0 text-paper"
    >
      <div className="flex h-full flex-col px-4 py-4 md:px-8 md:py-6">
        <div className="flex items-center justify-between gap-4">
          <button
            ref={closeRef}
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="min-h-11 text-small text-paper"
          >
            关闭
          </button>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => go(index - 1)}
              className="min-h-11 text-small text-paper"
            >
              上一张
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="min-h-11 text-small text-paper"
            >
              下一张
            </button>
          </div>
        </div>

        <div
          className="relative flex min-h-0 flex-1 items-center justify-center py-4"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (start === null) return;
            const delta = (event.changedTouches[0]?.clientX ?? start) - start;
            if (Math.abs(delta) < 48) return;
            go(delta > 0 ? index - 1 : index + 1);
          }}
        >
          {photo.image ? (
            <Image
              key={photo.id}
              src={photo.image.src}
              alt={photo.image.alt}
              width={photo.image.width}
              height={photo.image.height}
              sizes="100vw"
              unoptimized={photo.image.unoptimized}
              className="lightbox-image max-h-full w-auto max-w-full object-contain"
            />
          ) : (
            <div className="archive-plate aspect-[3/2] w-full max-w-3xl" aria-hidden="true" />
          )}
        </div>

        <div tabIndex={0} className="border-t border-paper/20 pt-4 text-small text-paper">
          {photo.caption}
        </div>
      </div>
    </dialog>
  );
}
