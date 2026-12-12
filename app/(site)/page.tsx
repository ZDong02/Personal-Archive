import { HomeAboutTeaser } from "@/components/sections/home-about-teaser";
import { HomeCollection } from "@/components/sections/home-collection";
import { HomeGarden } from "@/components/sections/home-garden";
import { HomeHero } from "@/components/sections/home-hero";
import { HomeJournal } from "@/components/sections/home-journal";
import { HomeMoments } from "@/components/sections/home-moments";
import { loadHome } from "@/lib/content/data";

/**
 * HOME 区块顺序（docs/ia.md）：
 * HERO / ABOUT-TEASER / SELECTED MOMENTS / RECENT JOURNAL / FEATURED COLLECTION / GARDEN NOTES
 * 间距依次 L1 / L4 / L5 / L6 / L2 / L8，无连续重复。
 * 数据：Supabase 数据层（fixtures 仅未配置时降级）；空区块整区隐藏，不渲染空骨架。
 */
export default async function HomePage() {
  const home = await loadHome();

  return (
    <>
      <HomeHero site={home.site} image={home.heroImage} />
      <HomeAboutTeaser site={home.site} />
      {home.moments.length > 0 ? <HomeMoments moments={home.moments} /> : null}
      {home.journal.length > 0 ? <HomeJournal entries={home.journal} /> : null}
      {home.collection ? <HomeCollection collection={home.collection} /> : null}
      {home.garden.length > 0 ? <HomeGarden notes={home.garden} /> : null}
    </>
  );
}
