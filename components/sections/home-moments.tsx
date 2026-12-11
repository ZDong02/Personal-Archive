import { Figure } from "@/components/primitives/figure";
import { Grid } from "@/components/primitives/grid";
import type { Moment } from "@/lib/content/types";
import { SectionIntro } from "./section-intro";

/**
 * SELECTED MOMENTS（6.1 / L5：5 / 4 / 3）。
 * 三张图比例互不相同（4:5 / 3:2 / 1:1），以不同上边距错落；间距档 B（128px）。
 * 图片为纸面占位，比例已预留；真实影像归档后替换 Figure 的媒体实现。
 */
export function HomeMoments({ moments }: { moments: Moment[] }) {
  return (
    <section aria-labelledby="moments-title" className="page-container mt-32">
      <SectionIntro
        label="SELECTED MOMENTS"
        title="被留下的瞬间"
        titleId="moments-title"
        href="/gallery"
        linkLabel="查看画廊"
      />
      <Grid className="mt-12">
        {moments.map((moment, index) => (
          <Figure
            key={moment.id}
            ratio={moment.ratio}
            plate={moment.plate}
            image={moment.image}
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            caption={moment.caption}
            captionSide="below"
            className={[
              index === 0 ? "col-span-4 md:col-span-4 lg:col-span-5" : "",
              index === 1 ? "col-span-4 md:col-span-4 lg:col-span-4 lg:mt-24" : "",
              index === 2 ? "col-span-4 md:col-span-4 lg:col-span-3 lg:mt-12" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          />
        ))}
      </Grid>
    </section>
  );
}
