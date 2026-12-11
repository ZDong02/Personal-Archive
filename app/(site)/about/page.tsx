import type { Metadata } from "next";
import { AboutContact } from "@/components/sections/about-contact";
import { AboutHero } from "@/components/sections/about-hero";
import { AboutInterests } from "@/components/sections/about-interests";
import { AboutMotivation } from "@/components/sections/about-motivation";
import { AboutPreferences } from "@/components/sections/about-preferences";
import { demoAbout } from "@/fixtures";

export const metadata: Metadata = {
  title: "关于",
};

/**
 * ABOUT 区块顺序（6.2）：
 * 肖像 → 自我介绍 → 生活态度 → 兴趣（L4）→ 摄影与艺术偏好（L8，3/9）
 * → 创作初衷（L4）→ 联系方式（有值才渲染）。
 * 构图依次 L3 → L4 → L8 → L4 → 3/9，无连续重复。
 * 间距只用 A=96px（mt-24）与 B=128px（mt-32）两档。
 */
export default function AboutPage() {
  const contact = demoAbout.contact;

  return (
    <>
      <AboutHero
        portrait={demoAbout.portrait}
        portraitCaption={demoAbout.portraitCaption}
        intro={demoAbout.intro}
        attitude={demoAbout.attitude}
      />
      <AboutInterests interests={demoAbout.interests} />
      <AboutPreferences preferences={demoAbout.preferences} />
      <AboutMotivation motivation={demoAbout.motivation} />
      {contact ? <AboutContact contact={contact} /> : null}
    </>
  );
}
