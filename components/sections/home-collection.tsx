import { TextLink } from "@/components/primitives/button";
import { Figure } from "@/components/primitives/figure";
import { Grid } from "@/components/primitives/grid";
import { Label } from "@/components/primitives/label";
import type { FeaturedCollection } from "@/lib/content/types";

/**
 * FEATURED COLLECTION（6.1 / L2：5 / 7）。
 * 左文右 2:3 封面；评分用五个 8px 方块，实心 ink / 空心 rule-strong（6.5）。间距档 A（96px）。
 */
export function HomeCollection({ collection }: { collection: FeaturedCollection }) {
  const rating = Math.min(5, Math.max(0, Math.round(collection.rating)));

  return (
    <section aria-labelledby="collection-title" className="page-container mt-24">
      <Grid className="items-start">
        <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:pr-8">
          <Label className="text-ink-muted">COLLECTION · {collection.category}</Label>
          <h2 id="collection-title" className="mt-3 text-h2 text-ink">
            {collection.title}
          </h2>
          <p className="mt-4 text-small text-ink-muted tnum">
            {collection.creator} · {collection.releaseYear} · 收藏于 {collection.collectedAt}
          </p>
          <p className="measure mt-6 text-body text-ink">{collection.note}</p>
          <div
            role="img"
            aria-label={`个人评分 ${rating} / 5`}
            className="mt-6 flex items-center gap-1"
          >
            {Array.from({ length: 5 }).map((_, index) => (
              <span
                key={index}
                aria-hidden="true"
                className={
                  index < rating
                    ? "h-2 w-2 bg-ink"
                    : "h-2 w-2 border border-rule-strong"
                }
              />
            ))}
          </div>
          <TextLink
            href={`/collection/${collection.category.toLowerCase()}/${collection.id}`}
            className="mt-8"
          >
            查看收藏
          </TextLink>
        </div>
        <div className="col-span-4 md:col-span-8 lg:col-span-7">
          <Figure
            ratio="2/3"
            plate="COVER"
            image={collection.cover}
            sizes="(min-width: 1024px) 33vw, 100vw"
            caption={`《${collection.title}》 · ${collection.creator} · ${collection.releaseYear}`}
            captionSide="below"
            className="lg:ml-auto lg:w-2/3"
          />
        </div>
      </Grid>
    </section>
  );
}
