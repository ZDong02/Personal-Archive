import { Grid } from "@/components/primitives/grid";
import { Prose } from "@/components/primitives/prose";
import { SectionIntro } from "./section-intro";

/**
 * 创作初衷（6.2 / L4：左空 3 + 6）。
 * 间距档：B（128px）；文字列受 34em 限制。
 */
export function AboutMotivation({ motivation }: { motivation: string }) {
  return (
    <section aria-labelledby="motivation-title" className="page-container mt-32">
      <Grid>
        <div className="col-span-4 md:col-span-6 md:col-start-2 lg:col-span-6 lg:col-start-4">
          <SectionIntro label="MOTIVATION" title="创作初衷" titleId="motivation-title" />
          <Prose className="mt-6">
            <p className="text-body-lg">{motivation}</p>
          </Prose>
        </div>
      </Grid>
    </section>
  );
}
