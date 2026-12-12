/** 前台内容的数据形状；Phase 1 由 fixtures 提供，Phase 2 起由 RSC 数据层提供。 */

export type ContentRatio = "4/5" | "3/2" | "1/1" | "2/3" | "16/9" | "4/3" | "3/4";

/** 演示/内容图片的元数据；真实文件由媒体管线提供，Phase 2 使用 public/demo。 */
export interface ContentImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** 可选图注（主体 · 地点 · 日期）；与 alt 区分，避免重复朗读。 */
  caption?: string;
  /** 走 /media/[id] 私有出口的图片必须绕过 next/image 优化器（无会话会被 302 打断）。 */
  unoptimized?: boolean;
}

export interface SiteInfo {
  name: string;
  intro: string;
  aboutTeaser: string;
  established: number;
}

export interface Moment {
  id: string;
  plate: string;
  caption: string;
  ratio: ContentRatio;
  image?: ContentImage;
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  excerpt: string;
  category: string;
  image?: ContentImage;
}

export interface FeaturedCollection {
  id: string;
  title: string;
  originalTitle: string;
  creator: string;
  releaseYear: number;
  category: "MOVIES" | "MUSIC" | "BOOKS" | "ART";
  collectedAt: string;
  note: string;
  rating: number;
  cover?: ContentImage;
}

export interface GardenNote {
  id: string;
  title: string;
  topic: string;
  updated: string;
  backlinks: number;
}

export interface HomeContent {
  site: SiteInfo;
  heroImage?: ContentImage;
  moments: Moment[];
  journal: JournalEntry[];
  /** DB 模式下收藏表可能为空；HOME 对应区块隐藏。 */
  collection?: FeaturedCollection;
  garden: GardenNote[];
}

/* ---------- Phase 2 内容形状（fixtures 驱动；Phase 4 起由 Supabase 提供） ---------- */

export interface AboutContent {
  portraitCaption: string;
  portrait?: ContentImage;
  intro: string;
  attitude: string;
  interests: Array<{
    title: string;
    body: string;
    ratio: ContentRatio;
    caption: string;
    image?: ContentImage;
  }>;
  preferences: Array<{
    label: string;
    items: string[];
  }>;
  motivation: string;
  contact?: {
    label: string;
    value: string;
    href?: string;
  };
}

export interface JournalFigure {
  ratio: ContentRatio;
  caption: string;
  plate: string;
  placement: "inline" | "bleed";
  image?: ContentImage;
}

export interface JournalPost {
  slug: string;
  title: string;
  date: string;
  readingMinutes: number;
  category: string;
  tags: string[];
  excerpt: string;
  content: string[];
  figures: JournalFigure[];
  relatedCollectionId?: string;
  relatedGardenId?: string;
}

export interface JournalIndex {
  posts: JournalPost[];
  categories: string[];
  tags: string[];
}

export interface GalleryPhoto {
  id: string;
  caption: string;
  ratio: ContentRatio;
  plate: string;
  category: string;
  date: string;
  image?: ContentImage;
}

export interface GalleryIndex {
  photos: GalleryPhoto[];
  categories: string[];
  dateRange: string;
}

export type CollectionCategory = "MOVIES" | "MUSIC" | "BOOKS" | "ART";

export interface CollectionItem {
  id: string;
  category: CollectionCategory;
  title: string;
  originalTitle: string;
  creator: string;
  genre: string;
  releaseYear: number;
  collectedAt: string;
  description: string;
  note: string;
  rating: number | null;
  tags: string[];
  cover?: ContentImage;
  relatedArticles?: Array<{ slug: string; title: string }>;
  relatedNotes?: Array<{ id: string; title: string }>;
}

export interface CollectionIndex {
  items: CollectionItem[];
}

export interface GardenTopic {
  slug: string;
  name: string;
  description: string;
  noteCount: number;
  updated: string;
}

export interface GardenNoteDetail {
  id: string;
  title: string;
  topic: string;
  status: "seedling" | "growing" | "evergreen";
  created: string;
  updated: string;
  content: string[];
  images?: ContentImage[];
  backlinks: Array<{ id: string; title: string }>;
  related: Array<{ type: "journal" | "collection"; id: string; title: string; category?: CollectionCategory }>;
}

export interface GardenIndex {
  notes: GardenNoteDetail[];
  topics: GardenTopic[];
}
