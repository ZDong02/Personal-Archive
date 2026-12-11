import { TextLink } from "@/components/primitives/button";
import { Grid } from "@/components/primitives/grid";
import { Label } from "@/components/primitives/label";
import type { SiteInfo } from "@/lib/content/types";

/**
 * ABOUT-TEASER（6.1 / L4：左空 2 + 6）。
 * 间距档：A（96px）。文字列受 34em 限制，在 6 栏内左对齐。
 */
export function HomeAboutTeaser({ site }: { site: SiteInfo }) {
  return (
    <section aria-labelledby="about-teaser-title" className="page-container mt-24">
      <Grid>
        <div className="col-span-4 md:col-span-6 md:col-start-2 lg:col-span-6 lg:col-start-3">
          <Label className="text-ink-muted">ABOUT</Label>
          <h2 id="about-teaser-title" className="mt-3 text-h2 text-ink">
            关于这本档案
          </h2>
          <p className="measure mt-6 text-body-lg text-ink">{site.aboutTeaser}</p>
          <TextLink href="/about" className="mt-8">
            阅读关于
          </TextLink>
        </div>
      </Grid>
    </section>
  );
}
