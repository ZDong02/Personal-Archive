import { Figure } from "@/components/primitives/figure";
import { Grid } from "@/components/primitives/grid";
import { Label } from "@/components/primitives/label";
import type { AboutContent } from "@/lib/content/types";
import { SectionIntro } from "./section-intro";

type Interest = AboutContent["interests"][number];

interface AboutInterestsProps {
  interests: Interest[];
}

/**
 * ABOUT 兴趣（6.2 / L4：左空 2–3 + 6）。
 * 两组兴趣共用一条 6 栏文字列，配图比例依次 3:2 与 1:1（fixtures 提供）；
 * 图片与文字均保持原始比例，不裁切。间距档：A（96px）。
 */
export function AboutInterests({ interests }: AboutInterestsProps) {
  return (
    <section aria-labelledby="interests-title" className="page-container mt-24">
      <Grid>
        <div className="col-span-4 md:col-span-6 md:col-start-2 lg:col-span-6 lg:col-start-3">
          <SectionIntro label="INTERESTS" title="兴趣" titleId="interests-title" />

          {interests.map((interest, index) => (
            <article key={interest.title} className="mt-12 border-t border-rule pt-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-h3 text-ink">{interest.title}</h3>
                <Label className="tnum text-ink-muted">
                  {String(index + 1).padStart(2, "0")}
                </Label>
              </div>
              <p className="measure mt-3 text-body text-ink">{interest.body}</p>
              <Figure
                ratio={interest.ratio}
                image={interest.image}
                plate={`PLATE ${String(index + 1).padStart(2, "0")}`}
                caption={interest.caption}
                sizes="(min-width: 1440px) 37vw, (min-width: 1024px) 45vw, (min-width: 768px) 70vw, 100vw"
                className="mt-6"
              />
            </article>
          ))}
        </div>
      </Grid>
    </section>
  );
}
