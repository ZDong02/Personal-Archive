import type { Metadata } from "next";
import { HomeAboutTeaser } from "@/components/sections/home-about-teaser";
import { HomeCollection } from "@/components/sections/home-collection";
import { HomeGarden } from "@/components/sections/home-garden";
import { HomeHero } from "@/components/sections/home-hero";
import { HomeJournal } from "@/components/sections/home-journal";
import { HomeMoments } from "@/components/sections/home-moments";
import { demoHome } from "@/fixtures";

export const metadata: Metadata = {
  title: "Home",
};

/**
 * HOME 区块顺序（docs/ia.md）：
 * HERO / ABOUT-TEASER / SELECTED MOMENTS / RECENT JOURNAL / FEATURED COLLECTION / GARDEN NOTES
 * 间距只用 A=96px 与 B=128px 两档；构图依次 L1 / L4 / L5 / L6 / L2 / L8，无连续重复。
 */
export default function HomePage() {
  return (
    <>
      <HomeHero site={demoHome.site} image={demoHome.heroImage} />
      <HomeAboutTeaser site={demoHome.site} />
      <HomeMoments moments={demoHome.moments} />
      <HomeJournal entries={demoHome.journal} />
      <HomeCollection collection={demoHome.collection} />
      <HomeGarden notes={demoHome.garden} />
    </>
  );
}
