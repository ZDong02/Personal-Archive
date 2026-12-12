import Image from "next/image";
import Link from "next/link";
import { MarkdownBlocks } from "@/components/content/markdown-block";
import { Breadcrumbs } from "@/components/primitives/breadcrumbs";
import { Display } from "@/components/primitives/display";
import { Figure } from "@/components/primitives/figure";
import { Grid } from "@/components/primitives/grid";
import { Label } from "@/components/primitives/label";
import { Prose } from "@/components/primitives/prose";
import { Row, RowList } from "@/components/primitives/row-list";
import { categoryInfo } from "@/lib/content/constants";
import type {
  CollectionItem,
  ContentImage,
  GardenNoteDetail,
  JournalPost,
} from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";

/**
 * JOURNAL 详情（6.3）。
 * 元素顺序：面包屑 → 标题（8 栏 + 日期/阅读时长 4 栏）→ 正文（lg 空 3 + 6 栏）
 * → 插图（L9：空 2 + 8 + 右 2）→ 标签 → 同类日志（≤3 条文本行）
 * → 关联收藏/笔记（L8：3 / 9）→ 上一篇/下一篇（6 / 6）。
 * 间距只用 A（96px）与 B（128px）两档。日志插图不属于 EX-2，一律按 L9 内联，不做出血。
 */

interface JournalArticleProps {
  post: JournalPost;
  relatedPosts: JournalPost[];
  relatedCollection?: CollectionItem;
  relatedNote?: GardenNoteDetail;
  prev?: JournalPost;
  next?: JournalPost;
}

interface ArchiveRowProps {
  href: string;
  kind: string;
  title: string;
  meta: string;
  image?: ContentImage;
}

/** L8 图注式横条：小图（3 栏）+ 右置元信息（9 栏），缩略图保持原始比例。 */
function ArchiveRow({ href, kind, title, meta, image }: ArchiveRowProps) {
  return (
    <Row>
      <Link href={href} className="row-link block py-6">
        <Grid className="items-center">
          <div className="col-span-1 md:col-span-2 lg:col-span-3">
            {image ? (
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(min-width: 1024px) 96px, (min-width: 768px) 80px, 64px"
                loading="lazy"
                unoptimized={image.unoptimized}
                className="h-auto w-16 md:w-20 lg:w-24"
              />
            ) : (
              <div
                aria-hidden="true"
                className="archive-plate aspect-[3/2] w-16 md:w-20 lg:w-24"
              />
            )}
          </div>
          <div className="col-span-3 md:col-span-6 lg:col-span-9">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <div className="min-w-0">
                <Label className="text-ink-muted">{kind}</Label>
                <p className="row-title mt-2 text-body text-ink">{title}</p>
              </div>
              <p className="text-small text-ink-muted tnum">{meta}</p>
            </div>
          </div>
        </Grid>
      </Link>
    </Row>
  );
}

export function JournalArticle({
  post,
  relatedPosts,
  relatedCollection,
  relatedNote,
  prev,
  next,
}: JournalArticleProps) {
  const year = post.date.slice(0, 4);
  const tags = post.tags.slice(0, 6);

  return (
    <article>
      <div className="page-container pt-12">
        <Breadcrumbs
          items={[
            { label: "JOURNAL", href: "/journal" },
            { label: year },
            { label: post.title },
          ]}
        />

        <Grid className="mt-6 items-end">
          <div className="col-span-4 md:col-span-8">
            <Display as="h1" size="h1" className="text-ink">
              {post.title}
            </Display>
          </div>
          <div className="col-span-4 md:col-span-8 lg:col-span-4">
            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-small text-ink-muted lg:mt-0 lg:flex-col lg:items-end lg:text-right">
              <span className="tnum">{post.date}</span>
              <span>{post.readingMinutes}&nbsp;分钟阅读</span>
            </div>
          </div>
        </Grid>
      </div>

      <div className="page-container mt-24">
        <Grid>
          <Prose className="col-span-4 md:col-span-6 md:col-start-2 lg:col-span-6 lg:col-start-4">
            <MarkdownBlocks blocks={post.content} paragraphClassName="text-body-lg" />
          </Prose>

          {post.figures.map((figure) => (
            <div
              key={figure.plate}
              className="col-span-4 mt-8 md:col-span-6 md:col-start-2 lg:col-span-8 lg:col-start-3"
            >
              <Figure
                ratio={figure.ratio}
                caption={figure.caption}
                image={figure.image}
                plate={figure.plate}
                sizes="(min-width: 1024px) 60vw, (min-width: 768px) 70vw, 90vw"
              />
            </div>
          ))}

          {tags.length > 0 ? (
            <div className="col-span-4 flex flex-wrap items-baseline gap-x-3 gap-y-2 md:col-span-6 md:col-start-2 lg:col-span-6 lg:col-start-4">
              <Label zh className="text-ink-muted">
                标签
              </Label>
              <p className="text-small text-ink-muted">{tags.join(" · ")}</p>
            </div>
          ) : null}
        </Grid>
      </div>

      {relatedPosts.length > 0 ? (
        <section aria-labelledby="related-journal" className="page-container mt-32">
          <Label as="h2" id="related-journal" className="text-ink-muted">
            RELATED JOURNAL
          </Label>
          <RowList className="mt-6">
            {relatedPosts.map((item) => (
              <Row key={item.slug}>
                <Link
                  href={`/journal/${item.slug}`}
                  className="row-link flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3"
                >
                  <span className="row-title text-body text-ink">{item.title}</span>
                  <span className="text-small text-ink-muted tnum">{item.date}</span>
                </Link>
              </Row>
            ))}
          </RowList>
        </section>
      ) : null}

      {relatedCollection || relatedNote ? (
        <section aria-labelledby="related-archive" className="page-container mt-24">
          <Label as="h2" id="related-archive" className="text-ink-muted">
            RELATED ARCHIVE
          </Label>
          <RowList className="mt-6">
            {relatedCollection ? (
              <ArchiveRow
                href={`/collection/${categoryInfo(relatedCollection.category).slug}/${relatedCollection.id}`}
                kind={`COLLECTION · ${relatedCollection.category}`}
                title={relatedCollection.title}
                meta={`${relatedCollection.creator} · ${relatedCollection.releaseYear}`}
                image={relatedCollection.cover}
              />
            ) : null}
            {relatedNote ? (
              <ArchiveRow
                href={`/garden/${relatedNote.id}`}
                kind="GARDEN NOTE"
                title={relatedNote.title}
                meta={`${relatedNote.topic} · ${relatedNote.updated}`}
                image={relatedNote.images?.[0]}
              />
            ) : null}
          </RowList>
        </section>
      ) : null}

      {prev || next ? (
        <nav aria-label="上一篇与下一篇" className="page-container mt-24">
          <Grid className="border-t border-rule">
            {prev ? (
              <div
                className={cn(
                  "col-span-4 py-6 md:col-span-4 lg:col-span-6",
                  next && "md:pr-8",
                )}
              >
                <Link href={`/journal/${prev.slug}`} className="group block">
                  <span className="sr-only">上一篇：</span>
                  <p className="text-body text-ink underline-offset-4 decoration-1 group-hover:underline">
                    {prev.title}
                  </p>
                  <p className="mt-2 text-small text-ink-muted tnum">{prev.date}</p>
                </Link>
              </div>
            ) : null}
            {next ? (
              <div
                className={cn(
                  "col-span-4 py-6 md:col-span-4 lg:col-span-6",
                  prev
                    ? "border-t border-rule md:border-t-0 md:border-l md:border-rule md:pl-8 md:text-right"
                    : "md:col-start-5 md:text-right lg:col-start-7",
                )}
              >
                <Link href={`/journal/${next.slug}`} className="group block">
                  <span className="sr-only">下一篇：</span>
                  <p className="text-body text-ink underline-offset-4 decoration-1 group-hover:underline">
                    {next.title}
                  </p>
                  <p className="mt-2 text-small text-ink-muted tnum">{next.date}</p>
                </Link>
              </div>
            ) : null}
          </Grid>
        </nav>
      ) : null}
    </article>
  );
}
