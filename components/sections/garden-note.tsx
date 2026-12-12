import Link from "next/link";
import { MarkdownBlocks } from "@/components/content/markdown-block";
import { Breadcrumbs } from "@/components/primitives/breadcrumbs";
import { Display } from "@/components/primitives/display";
import { Figure } from "@/components/primitives/figure";
import { Label } from "@/components/primitives/label";
import { Prose } from "@/components/primitives/prose";
import type { GardenNoteDetail } from "@/lib/content/types";

export interface GardenRelatedLink {
  type: "journal" | "collection";
  title: string;
  href: string;
}

interface GardenNoteProps {
  note: GardenNoteDetail;
  topicSlug?: string;
  relatedLinks: GardenRelatedLink[];
}

/**
 * GARDEN 笔记详情（6.6）。
 * 标题区 12 栏（标题 8 / 状态与日期 4）；正文按 L4（空 3 + 6）用 Prose，行长 34em；
 * 右侧 3 栏为「反向链接」与「关联」，反向链接每行一条。图片最多 2 张，3:2 或 4:5，不做图集。
 * 状态只用文字（seedling / growing / evergreen），不使用颜色。
 */
export function GardenNote({ note, topicSlug, relatedLinks }: GardenNoteProps) {
  const breadcrumbItems: Array<{ label: string; href?: string }> = [
    { label: "GARDEN", href: "/garden" },
  ];
  if (topicSlug) {
    breadcrumbItems.push({ label: note.topic, href: `/garden?topic=${topicSlug}` });
  }
  breadcrumbItems.push({ label: note.title });

  const images = note.images?.slice(0, 2) ?? [];

  return (
    <article aria-labelledby="note-title">
      <header className="page-container pt-12">
        <Breadcrumbs items={breadcrumbItems} />

        <div className="mt-8 grid-editorial items-end">
          <div className="col-span-4 md:col-span-8 lg:col-span-8">
            <Display as="h1" size="h1" id="note-title" className="text-ink">
              {note.title}
            </Display>
          </div>
          <div className="col-span-4 mt-6 text-small text-ink-muted md:col-span-8 lg:col-span-4 lg:mt-0 lg:text-right">
            <p>状态：{note.status}</p>
            <p className="mt-2">
              更新于<span className="tnum">{note.updated}</span> · 创建于<span className="tnum">{note.created}</span>
            </p>
          </div>
        </div>
      </header>

      <div className="page-container mt-16">
        <div className="grid-editorial items-start">
          <div className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-4">
            <Prose>
              <MarkdownBlocks blocks={note.content} />
            </Prose>

            {images.length > 0 ? (
              <div className="mt-12 flex flex-col gap-12">
                {images.map((image, index) => (
                  <Figure
                    key={`${image.src}-${index}`}
                    ratio={image.height > image.width ? "4/5" : "3/2"}
                    image={image}
                    caption={image.caption ?? ""}
                    sizes="(min-width: 1024px) 640px, (min-width: 768px) calc(100vw - 80px), calc(100vw - 40px)"
                  />
                ))}
              </div>
            ) : null}
          </div>

          <aside
            aria-label="笔记关联"
            className="col-span-4 mt-16 md:col-span-8 lg:col-span-3 lg:col-start-10 lg:mt-0"
          >
            <section aria-labelledby="note-backlinks-title">
              <Label as="h2" zh id="note-backlinks-title" className="text-ink-muted">
                反向链接
              </Label>
              {note.backlinks.length > 0 ? (
                <ul className="mt-4 border-t border-rule">
                  {note.backlinks.map((backlink) => (
                    <li key={backlink.id} className="border-b border-rule">
                      <Link
                        href={`/garden/${backlink.id}`}
                        className="row-link flex min-h-11 items-center py-2 text-small text-ink"
                      >
                        <span className="row-title truncate">{backlink.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-small text-ink-muted">还没有笔记指向这里</p>
              )}
            </section>

            <section aria-labelledby="note-related-title" className="mt-12">
              <Label as="h2" zh id="note-related-title" className="text-ink-muted">
                关联
              </Label>
              {relatedLinks.length > 0 ? (
                <ul className="mt-4 border-t border-rule">
                  {relatedLinks.map((item) => (
                    <li key={item.href} className="border-b border-rule">
                      <Link
                        href={item.href}
                        className="row-link flex min-h-11 items-center justify-between gap-4 py-2 text-small text-ink"
                      >
                        <span className="row-title min-w-0 truncate">{item.title}</span>
                        <Label className="shrink-0 text-ink-muted">
                          {item.type === "journal" ? "JOURNAL" : "COLLECTION"}
                        </Label>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-small text-ink-muted">还没有关联的内容</p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </article>
  );
}
