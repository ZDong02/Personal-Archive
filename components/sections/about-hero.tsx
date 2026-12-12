import Image from "next/image";
import { Caption } from "@/components/primitives/caption";
import { Display } from "@/components/primitives/display";
import { Label } from "@/components/primitives/label";
import type { ContentImage } from "@/lib/content/types";

interface AboutHeroProps {
  intro: string;
  attitude: string;
  portraitCaption: string;
  portrait?: ContentImage;
}

/**
 * ABOUT 首屏（6.2 / L3：肖像左 7 + 文右 5）。
 * 肖像为 4:5 bleed 竖图，贴左视口边缘（EX-2，object-fit: cover）；
 * 无肖像时改用 paper-alt 纸面板占满首屏高度，图注置于板内底部，并标注「待归档」，
 * 不伪造人物。首屏 min-height: 72dvh（.section-screen）；文字列受 34em 限制。
 */
export function AboutHero({ intro, attitude, portrait, portraitCaption }: AboutHeroProps) {
  return (
    <section
      aria-labelledby="about-title"
      className="section-screen page-container flex flex-col"
    >
      <div className="grid-editorial w-full flex-1 items-stretch">
        {/* L3：肖像 7 栏，bleed 贴左视口边缘 */}
        {portrait ? (
          <figure className="col-span-4 md:col-span-8 lg:col-span-7">
            <div className="bleed-left archive-plate relative aspect-[4/5]">
              {/* exception: EX-2 — 出血肖像允许 cover 裁切 */}
              <Image
                src={portrait.src}
                alt={portrait.alt}
                fill
                sizes="(min-width: 1024px) 58vw, 100vw"
                preload
                fetchPriority="high"
                loading="eager"
                unoptimized={portrait.unoptimized}
                className="object-cover"
              />
            </div>
            <Caption>{portraitCaption}</Caption>
          </figure>
        ) : (
          <figure className="bleed-left archive-plate relative col-span-4 flex aspect-[4/5] flex-col md:col-span-8 lg:col-span-7 lg:aspect-auto lg:h-full">
            <Label className="absolute left-3 top-3 text-ink-muted">
              PORTRAIT · AWAITING ARCHIVE
            </Label>
            <figcaption className="bleed-caption mt-auto pb-3 text-small text-ink-muted">
              {portraitCaption}
            </figcaption>
          </figure>
        )}

        {/* 文右 5 栏：label + h1 + 自我介绍（≤150 字，body-lg）+ 生活态度 */}
        <div className="col-span-4 mt-8 flex flex-col justify-end md:col-span-8 lg:col-span-5 lg:mt-0">
          <Label className="text-ink-muted">ABOUT</Label>
          <Display as="h1" size="h1" id="about-title" className="mt-3">
            关于这本档案
          </Display>
          <p className="measure mt-6 text-body-lg text-ink">{intro}</p>
          <div className="prose-editorial mt-6">
            <p>{attitude}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
