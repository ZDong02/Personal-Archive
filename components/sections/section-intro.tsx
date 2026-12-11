import { Label } from "@/components/primitives/label";
import { TextLink } from "@/components/primitives/button";

interface SectionIntroProps {
  label: string;
  title: string;
  titleId?: string;
  href?: string;
  linkLabel?: string;
}

/** 区块标题行：英文 label + 中文 h2 + 右侧具体动作链接（4.6.6，禁止零信息量文案）。 */
export function SectionIntro({ label, title, titleId, href, linkLabel }: SectionIntroProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <Label className="text-ink-muted">{label}</Label>
        <h2 id={titleId} className="mt-3 text-h2 text-ink">
          {title}
        </h2>
      </div>
      {href && linkLabel ? <TextLink href={href}>{linkLabel}</TextLink> : null}
    </div>
  );
}
