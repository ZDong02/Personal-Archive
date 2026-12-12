import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/primitives/breadcrumbs";
import { TextLink } from "@/components/primitives/button";
import { Display } from "@/components/primitives/display";
import { Grid } from "@/components/primitives/grid";
import { Label } from "@/components/primitives/label";
import { Row, RowList } from "@/components/primitives/row-list";
import { categoryInfo } from "@/lib/content/constants";
import type { CollectionItem } from "@/lib/content/types";

/**
 * COLLECTION 详情（6.5）：封面 5 栏（左）+ 信息 7 栏（右），定义列表顺序固定；
 * 个人感受 L9（空 2 + 8 + 右 2）、body-lg、≤34em；关联内容每组 L8 横条，最多 3 条。
 * 区块间距只用 96 / 128 两档。
 */
export function CollectionDetail({ item }: { item: CollectionItem }) {
  const category = categoryInfo(item.category);
  const tags = item.tags.slice(0, 6);
  const articles = item.relatedArticles ?? [];
  const notes = item.relatedNotes ?? [];
  const hasRelated = articles.length > 0 || notes.length > 0;

  return (
    <article>
      <div className="page-container pt-8">
        <Breadcrumbs
          items={[
            { label: "COLLECTION", href: "/collection" },
            { label: category.label, href: `/collection/${category.slug}` },
            { label: item.title },
          ]}
        />
      </div>

      <div className="page-container mt-8">
        <Grid className="items-start">
          <div className="col-span-4 md:col-span-8 lg:col-span-5">
            {/* 详情页封面保持原始比例；2:3 的 cover 裁切只用于 EX-5 登记的列表封面。 */}
            {item.cover ? (
              <Image
                src={item.cover.src}
                alt={item.cover.alt}
                width={item.cover.width}
                height={item.cover.height}
                sizes="(min-width: 1440px) 528px, (min-width: 1024px) 38vw, 100vw"
                preload
                fetchPriority="high"
                loading="eager"
                unoptimized={item.cover.unoptimized}
                className="h-auto w-full"
              />
            ) : (
              <div className="archive-plate relative aspect-[2/3] w-full">
                <span className="plate-mark text-label uppercase">COVER</span>
              </div>
            )}
          </div>

          <div className="col-span-4 mt-8 md:col-span-8 lg:col-span-7 lg:mt-0">
            <Label className="text-ink-muted">COLLECTION · {category.label}</Label>
            <Display as="h1" size="h1" className="mt-3 text-ink">
              {item.title}
            </Display>
            <p className="measure mt-4 text-body text-ink-muted">{item.description}</p>

            <dl className="mt-8 border-t border-rule">
              <InfoRow label="原文名称">{item.originalTitle}</InfoRow>
              <InfoRow label="作者/导演/艺术家">{item.creator}</InfoRow>
              <InfoRow label="类型">{item.genre}</InfoRow>
              <InfoRow label="发布年份">
                <span className="tnum">{item.releaseYear}</span>
              </InfoRow>
              <InfoRow label="收藏日期">
                <span className="tnum">{item.collectedAt}</span>
              </InfoRow>
              {item.rating !== null ? (
                <InfoRow label="个人评分">
                  <Rating value={item.rating} />
                </InfoRow>
              ) : null}
              {tags.length > 0 ? (
                <InfoRow label="标签">
                  <span className="text-ink-muted">{tags.join("、")}</span>
                </InfoRow>
              ) : null}
            </dl>
          </div>
        </Grid>
      </div>

      {item.note ? (
        <section aria-labelledby="collection-note-title" className="page-container mt-24">
          <Grid>
            <div className="col-span-4 md:col-span-8 lg:col-span-8 lg:col-start-3">
              <Label className="text-ink-muted">PERSONAL NOTE</Label>
              <h2 id="collection-note-title" className="mt-3 text-h2 text-ink">
                个人感受
              </h2>
              <p className="measure mt-6 text-body-lg text-ink">{item.note}</p>
            </div>
          </Grid>
        </section>
      ) : null}

      {hasRelated ? (
        <section
          aria-labelledby="collection-related-title"
          className="page-container mt-32"
        >
          <Label className="text-ink-muted">RELATED</Label>
          <h2 id="collection-related-title" className="mt-3 text-h2 text-ink">
            关联内容
          </h2>

          <div className="mt-8 space-y-12">
            {articles.length > 0 ? (
              <RelatedGroup
                label="JOURNAL"
                kind="日志"
                allHref="/journal"
                items={articles.map((article) => ({
                  key: article.slug,
                  title: article.title,
                  href: `/journal/${article.slug}`,
                }))}
              />
            ) : null}
            {notes.length > 0 ? (
              <RelatedGroup
                label="GARDEN"
                kind="笔记"
                allHref="/garden"
                items={notes.map((note) => ({
                  key: note.id,
                  title: note.title,
                  href: `/garden/${note.id}`,
                }))}
              />
            ) : null}
          </div>
        </section>
      ) : null}
    </article>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-7 gap-3 border-b border-rule py-4">
      <dt className="col-span-3 text-small text-ink-muted">{label}</dt>
      <dd className="col-span-4 text-small text-ink">{children}</dd>
    </div>
  );
}

function Rating({ value }: { value: number }) {
  const filled = Math.min(5, Math.max(0, Math.round(value)));

  return (
    <span
      role="img"
      aria-label={`个人评分 ${filled} / 5`}
      className="inline-flex items-center gap-1 align-middle"
    >
      {[0, 1, 2, 3, 4].map((index) => (
        <span
          key={index}
          aria-hidden="true"
          className={index < filled ? "h-2 w-2 bg-ink" : "h-2 w-2 border border-rule-strong"}
        />
      ))}
    </span>
  );
}

interface RelatedStripItem {
  key: string;
  title: string;
  href: string;
}

function RelatedGroup({
  label,
  kind,
  items,
  allHref,
}: {
  label: string;
  kind: string;
  items: RelatedStripItem[];
  allHref: string;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3">
        <Label className="text-ink-muted">{label}</Label>
        <span className="text-small text-ink-muted tnum">{items.length}&nbsp;条</span>
      </div>

      <RowList>
        {items.slice(0, 3).map((related, index) => (
          <Row key={related.key}>
            <Link
              href={related.href}
              className="row-link grid-editorial items-baseline gap-4 px-4 py-4 md:px-0"
            >
              <span className="col-span-4 text-small text-ink-muted md:col-span-2 lg:col-span-3">
                <span className="tnum">No. {String(index + 1).padStart(3, "0")}</span>
                <span className="ml-2">{kind}</span>
              </span>
              <span className="col-span-4 row-title text-body text-ink md:col-span-6 lg:col-span-9">
                {related.title}
              </span>
            </Link>
          </Row>
        ))}
      </RowList>

      {items.length > 3 ? (
        <div className="mt-2">
          <TextLink href={allHref}>查看全部 {items.length}&nbsp;条</TextLink>
        </div>
      ) : null}
    </div>
  );
}
