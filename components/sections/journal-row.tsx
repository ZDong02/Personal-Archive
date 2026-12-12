import Image from "next/image";
import Link from "next/link";
import { Row } from "@/components/primitives/row-list";
import type { JournalEntry } from "@/lib/content/types";

/**
 * JOURNAL 行式条目（4.7.5 / L6）。
 * 缩略图 160px（≥lg）/ 96px（<lg），3:2 槽位内 object-contain，保持原始比例不裁切；
 * 上下 24px；行高控制在 240px 以内；元信息右对齐。
 */
export function JournalRow({ entry }: { entry: JournalEntry }) {
  return (
    <Row>
      <Link
        href={`/journal/${entry.id}`}
        className="row-link flex gap-4 px-4 py-6 lg:gap-6 lg:px-0"
      >
        <div className="w-24 shrink-0 lg:w-40">
          <div className="archive-plate relative aspect-[3/2] w-full">
            {entry.image ? (
              <Image
                src={entry.image.src}
                alt={entry.image.alt}
                width={entry.image.width}
                height={entry.image.height}
                sizes="(min-width: 1024px) 160px, 96px"
                loading="lazy"
                unoptimized={entry.image.unoptimized}
                className="absolute inset-0 h-full w-full object-contain"
              />
            ) : null}
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="row-title truncate text-h3 text-ink">{entry.title}</h3>
          <p className="mt-2 text-small text-ink-muted">{entry.excerpt}</p>
          <p className="mt-2 flex gap-4 text-small text-ink-muted lg:hidden">
            <span className="tnum">{entry.date}</span>
            <span>{entry.category}</span>
          </p>
        </div>
        <div className="hidden shrink-0 flex-col items-end justify-between text-right text-small text-ink-muted lg:flex">
          <span className="tnum">{entry.date}</span>
          <span>{entry.category}</span>
        </div>
      </Link>
    </Row>
  );
}
