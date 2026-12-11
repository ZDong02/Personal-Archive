import type {
  AboutContent,
  CollectionIndex,
  GalleryIndex,
  GardenIndex,
  HomeContent,
  JournalIndex,
} from "@/lib/content/types";
import about from "./demo-about.json";
import collection from "./demo-collection.json";
import gallery from "./demo-gallery.json";
import garden from "./demo-garden.json";
import home from "./demo-home.json";
import journal from "./demo-journal.json";

/** Phase 1–2 的示例数据；Phase 4 起由 Supabase 数据层替换。 */
export const demoHome = home as HomeContent;
export const demoAbout = about as AboutContent;
export const demoJournal = journal as JournalIndex;
export const demoGallery = gallery as GalleryIndex;
export const demoCollection = collection as CollectionIndex;
export const demoGarden = garden as GardenIndex;
