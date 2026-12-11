import { Grid } from "@/components/primitives/grid";
import type { AboutContent } from "@/lib/content/types";
import { SectionIntro } from "./section-intro";

interface AboutPreferencesProps {
  preferences: AboutContent["preferences"];
}

/**
 * 摄影与艺术偏好（6.2 / L8：3 / 9 横条）。
 * 左 3 栏标签、右 9 栏偏好词条，逐行 hairline；间距档：B（128px）。
 * 以文字呈现偏好，不做技能条、进度条或标签胶囊。
 */
export function AboutPreferences({ preferences }: AboutPreferencesProps) {
  return (
    <section aria-labelledby="preferences-title" className="page-container mt-32">
      <Grid>
        <div className="col-span-4 md:col-span-8 lg:col-span-12">
          <SectionIntro label="PREFERENCES" title="摄影与艺术" titleId="preferences-title" />
        </div>
      </Grid>

      <dl className="mt-8 border-t border-rule">
        {preferences.map((group) => (
          <div
            key={group.label}
            className="grid-editorial items-baseline border-b border-rule py-6"
          >
            <dt className="col-span-4 text-small text-ink-muted md:col-span-2 lg:col-span-3">
              {group.label}
            </dt>
            <dd className="col-span-4 text-body text-ink md:col-span-6 lg:col-span-9">
              {group.items.join("、")}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
