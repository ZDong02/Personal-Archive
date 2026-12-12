import { AboutContact } from "@/components/sections/about-contact";
import { AboutHero } from "@/components/sections/about-hero";
import { AboutInterests } from "@/components/sections/about-interests";
import { AboutMotivation } from "@/components/sections/about-motivation";
import { AboutPreferences } from "@/components/sections/about-preferences";
import { loadAbout } from "@/lib/content/data";

/**
 * ABOUT 区块顺序（6.2）：
 * 肖像 → 自我介绍 → 生活态度 → 兴趣（L4）→ 摄影与艺术偏好（L8，3/9）
 * → 创作初衷（L4）→ 联系方式（有值才渲染）。
 * 构图依次 L3 → L4 → L8 → L4 → 3/9，无连续重复。
 * 间距只用 A=96px（mt-24）与 B=128px（mt-32）两档。
 * schema 无 ABOUT 内容表：主体为静态文案，intro 读 site_settings（D-019）。
 */
export default async function AboutPage() {
  const about = await loadAbout();
  const contact = about.contact;

  return (
    <>
      <AboutHero
        portrait={about.portrait}
        portraitCaption={about.portraitCaption}
        intro={about.intro}
        attitude={about.attitude}
      />
      <AboutInterests interests={about.interests} />
      <AboutPreferences preferences={about.preferences} />
      <AboutMotivation motivation={about.motivation} />
      {contact ? <AboutContact contact={contact} /> : null}
    </>
  );
}
