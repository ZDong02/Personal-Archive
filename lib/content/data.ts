import "server-only";

import {
  demoAbout,
  demoCollection,
  demoGarden,
  demoGallery,
  demoHome,
  demoJournal,
} from "@/fixtures";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatDotDate, ratioFor, readingMinutesFor } from "./format";
import type {
  AboutContent,
  CollectionCategory,
  CollectionIndex,
  CollectionItem,
  ContentImage,
  FeaturedCollection,
  GalleryIndex,
  GalleryPhoto,
  GardenIndex,
  GardenNote,
  GardenNoteDetail,
  GardenTopic,
  HomeContent,
  JournalEntry,
  JournalIndex,
  JournalPost,
  Moment,
} from "./types";

/**
 * 前台数据层（Phase 4）：已配置 Supabase 时全部由 DB 查询驱动，
 * 「OWNER 看全部、ACTIVE 看 published」由 RLS 依据 JWT claims 完成，loaders 不重复判角色。
 * 未配置 → 回落 fixtures（只读开发模式，行为与 Phase 1–2 一致）；
 * 已配置但查询失败 → 返回空结构（如实空态），绝不回落演示数据。
 * 说明：GALLERY 分类、GARDEN 笔记图片、日志→花园关联在当前 schema 中无字段/关联表，
 * DB 模式下相应能力缺席（D-019）。
 */

interface MediaRow {
  id: string;
  alt_text: string;
  file_name: string;
  width: number;
  height: number;
  variants: Record<string, Record<string, { path?: string }>> | null;
}

type Db = Awaited<ReturnType<typeof createServerSupabase>>;

/** 已配置但查询失败时的兜底：返回空结构，不吞页（错误已记入控制台）。 */
async function withDb<T>(fallback: () => T, run: (db: Db) => Promise<T>): Promise<T> {
  try {
    const db = await createServerSupabase();
    return await run(db);
  } catch (error) {
    console.error("[content] 数据层查询失败：", error);
    return fallback();
  }
}

/** /media/[id] 私有出口图片；必须 unoptimized（图片优化器无会话会被 302 打断）。 */
function mediaImage(row: MediaRow, target = 1440): ContentImage {
  const sizes = Object.keys(row.variants ?? {})
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isFinite(value) && row.variants?.[String(value)]?.avif?.path);
  const within = sizes.filter((size) => size <= target).sort((a, b) => b - a);
  const variant = within[0] ?? sizes.sort((a, b) => a - b)[0];
  return {
    src: variant
      ? `/media/${row.id}?variant=${variant}&format=avif`
      : `/media/${row.id}?format=orig`,
    alt: row.alt_text || row.file_name,
    width: row.width,
    height: row.height,
    unoptimized: true,
  };
}

function splitBlocks(content: string): string[] {
  return content
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 0);
}

/* ---------- 站点设置 ---------- */

export interface SiteSettings {
  siteName: string;
  introduction: string;
}

export function loadSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) {
    return Promise.resolve({ siteName: demoHome.site.name, introduction: demoAbout.intro });
  }
  return withDb(
    () => ({ siteName: demoHome.site.name, introduction: demoAbout.intro }),
    async (db) => {
      const { data } = await db
        .from("site_settings")
        .select("site_name, introduction")
        .eq("id", 1)
        .maybeSingle<{ site_name: string; introduction: string }>();
      return {
        siteName: data?.site_name || demoHome.site.name,
        introduction: data?.introduction || demoAbout.intro,
      };
    },
  );
}

export async function loadAbout(): Promise<AboutContent> {
  if (!isSupabaseConfigured()) return demoAbout;
  // schema 无 ABOUT 内容表（D-019）：其余字段保持静态文案，仅 intro 读后台设置。
  const settings = await loadSiteSettings();
  return { ...demoAbout, intro: settings.introduction };
}

/* ---------- HOME ---------- */

export async function loadHome(): Promise<HomeContent> {
  if (!isSupabaseConfigured()) return demoHome;
  return withDb<HomeContent>(
    () => ({ site: demoHome.site, moments: [], journal: [], garden: [] }),
    async (db) => {
      const [settingsRes, momentsRes, journalRes, collectionRes, gardenRes] = await Promise.all([
        db
          .from("site_settings")
          .select(
            "site_name, hero:media!site_settings_hero_media_id_fkey(id, alt_text, file_name, width, height, variants)",
          )
          .eq("id", 1)
          .maybeSingle(),
        db
          .from("media")
          .select("id, alt_text, file_name, width, height, variants")
          .order("created_at", { ascending: false })
          .limit(3),
        db
          .from("articles")
          .select(
            "id, slug, title, excerpt, published_at, cover:media!articles_cover_media_id_fkey(id, alt_text, file_name, width, height, variants), links:article_category_links(article_categories(name))",
          )
          // 可见性交给 RLS：ACTIVE 只见 published，OWNER 见全部（含草稿）。
          .order("published_at", { ascending: false })
          .limit(3),
        db
          .from("collections")
          .select(
            "id, title, original_title, category, creator, genre, release_year, collected_at, description, personal_note, rating, cover:media!collections_cover_media_id_fkey(id, alt_text, file_name, width, height, variants)",
          )
          .order("collected_at", { ascending: false })
          .limit(1),
        db
          .from("garden_notes")
          .select(
            "id, title, updated_at, topic:garden_topics(name), links_a:garden_note_links!garden_note_links_note_a_id_fkey(note_b_id), links_b:garden_note_links!garden_note_links_note_b_id_fkey(note_a_id)",
          )
          .order("updated_at", { ascending: false })
          .limit(3),
      ]);
      if (settingsRes.error || momentsRes.error || journalRes.error || collectionRes.error || gardenRes.error) {
        throw settingsRes.error ?? momentsRes.error ?? journalRes.error ?? collectionRes.error ?? gardenRes.error;
      }

      const site: HomeContent["site"] = {
        ...demoHome.site,
        name: (settingsRes.data as { site_name: string } | null)?.site_name || demoHome.site.name,
      };

      const moments: Moment[] = ((momentsRes.data ?? []) as unknown as MediaRow[]).map(
        (row, index) => ({
          id: row.id,
          plate: `PLATE ${index + 1}`,
          caption: row.alt_text || row.file_name,
          ratio: ratioFor(row.width, row.height),
          image: mediaImage(row),
        }),
      );

      interface JournalListRow {
        slug: string;
        title: string;
        excerpt: string;
        published_at: string | null;
        cover: MediaRow | null;
        links: Array<{ article_categories: { name: string } | null }> | null;
      }
      const journal: JournalEntry[] = ((journalRes.data ?? []) as unknown as JournalListRow[]).map(
        (row) => ({
          id: row.slug,
          date: formatDotDate(row.published_at ?? ""),
          title: row.title,
          excerpt: row.excerpt,
          category: row.links?.[0]?.article_categories?.name ?? "",
          image: row.cover ? mediaImage(row.cover) : undefined,
        }),
      );

      const collectionRow = (collectionRes.data ?? []) as unknown as CollectionRow[];
      const collection: FeaturedCollection | undefined = collectionRow[0]
        ? { ...collectionFromRow(collectionRow[0], [], [], []), rating: collectionRow[0].rating ?? 0 }
        : undefined;

      interface GardenListRow {
        id: string;
        title: string;
        updated_at: string;
        topic: { name: string } | null;
        links_a: Array<{ note_b_id: string }> | null;
        links_b: Array<{ note_a_id: string }> | null;
      }
      const garden: GardenNote[] = ((gardenRes.data ?? []) as unknown as GardenListRow[]).map(
        (row) => ({
          id: row.id,
          title: row.title,
          topic: row.topic?.name ?? "",
          updated: formatDotDate(row.updated_at),
          backlinks: (row.links_a?.length ?? 0) + (row.links_b?.length ?? 0),
        }),
      );

      return { site, moments, journal, collection, garden };
    },
  );
}

/* ---------- JOURNAL ---------- */

const ARTICLE_LIST_SELECT =
  "id, slug, title, excerpt, published_at, cover:media!articles_cover_media_id_fkey(id, alt_text, file_name, width, height, variants), links:article_category_links(article_categories(name))";

interface ArticleListRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  published_at: string | null;
  cover: MediaRow | null;
  links: Array<{ article_categories: { name: string } | null }> | null;
}

function toJournalPost(row: ArticleListRow, content: string, figures: JournalPost["figures"]): JournalPost {
  return {
    slug: row.slug,
    title: row.title,
    date: formatDotDate(row.published_at ?? ""),
    readingMinutes: readingMinutesFor(content),
    category: row.links?.[0]?.article_categories?.name ?? "",
    tags: [],
    excerpt: row.excerpt,
    content: splitBlocks(content),
    figures,
  };
}

export async function loadJournalIndex(): Promise<JournalIndex> {
  if (!isSupabaseConfigured()) return demoJournal;
  return withDb<JournalIndex>(
    () => ({ posts: [], categories: [], tags: [] }),
    async (db) => {
      const [articlesRes, categoriesRes, tagLinksRes] = await Promise.all([
        db
          .from("articles")
          .select(ARTICLE_LIST_SELECT)
          // 可见性交给 RLS：ACTIVE 只见 published，OWNER 见全部（含草稿）。
          .order("published_at", { ascending: false }),
        db.from("article_categories").select("name").order("sort_order", { ascending: true }),
        db.from("content_tags").select("content_id, tag:tags(name)").eq("content_type", "article"),
      ]);
      if (articlesRes.error || categoriesRes.error || tagLinksRes.error) {
        throw articlesRes.error ?? categoriesRes.error ?? tagLinksRes.error;
      }

      const tagNames = new Map<string, string[]>();
      for (const link of (tagLinksRes.data ?? []) as unknown as Array<{
        content_id: string;
        tag: { name: string } | null;
      }>) {
        if (!link.tag?.name) continue;
        tagNames.set(link.content_id, [...(tagNames.get(link.content_id) ?? []), link.tag.name]);
      }

      const posts = ((articlesRes.data ?? []) as unknown as ArticleListRow[]).map((row) => ({
        ...toJournalPost(row, "", []),
        tags: tagNames.get(row.id) ?? [],
      }));

      return {
        posts,
        categories: ((categoriesRes.data ?? []) as unknown as Array<{ name: string }>).map(
          (row) => row.name,
        ),
        tags: [...tagNames.values()].flat(),
      };
    },
  );
}

export interface JournalDetail {
  post: JournalPost;
  relatedPosts: JournalPost[];
  relatedCollection?: CollectionItem;
  relatedNote?: GardenNoteDetail;
  prev?: JournalPost;
  next?: JournalPost;
}

function demoJournalDetail(slug: string): JournalDetail | undefined {
  const posts = demoJournal.posts;
  const index = posts.findIndex((item) => item.slug === slug);
  if (index === -1) return undefined;
  const post = posts[index];
  return {
    post,
    relatedPosts: posts
      .filter((item) => item.slug !== slug && item.category === post.category)
      .slice(0, 3),
    relatedCollection: post.relatedCollectionId
      ? demoCollection.items.find((item) => item.id === post.relatedCollectionId)
      : undefined,
    relatedNote: post.relatedGardenId
      ? demoGarden.notes.find((item) => item.id === post.relatedGardenId)
      : undefined,
    prev: index > 0 ? posts[index - 1] : undefined,
    next: index < posts.length - 1 ? posts[index + 1] : undefined,
  };
}

export async function loadJournalPost(slug: string): Promise<JournalDetail | undefined> {
  if (!isSupabaseConfigured()) return demoJournalDetail(slug);
  return withDb<JournalDetail | undefined>(
    () => undefined,
    async (db) => {
      const { data: article, error } = await db
        .from("articles")
        .select(
          // 不复用 ARTICLE_LIST_SELECT：这里的 links 需要带 category_id，且不能与其重复声明。
          "id, slug, title, excerpt, published_at, content, cover:media!articles_cover_media_id_fkey(id, alt_text, file_name, width, height, variants), links:article_category_links(category_id, article_categories(name))",
        )
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      if (!article) return undefined;
      const row = article as unknown as ArticleListRow & { content: string | null };

      const { data: mediaLinks, error: mediaError } = await db
        .from("article_media")
        .select("media:media(id, alt_text, file_name, width, height, variants), caption, role")
        .eq("article_id", row.id)
        .order("position");
      if (mediaError) throw mediaError;

      const figures = ((mediaLinks ?? []) as unknown as Array<{
        media: MediaRow;
        caption: string | null;
        role: string;
      }>)
        .filter((link) => link.role === "inline")
        .map((link, index) => ({
          ratio: ratioFor(link.media.width, link.media.height),
          caption: link.caption ?? "",
          plate: `PLATE ${index + 1}`,
          placement: "inline" as const,
          image: mediaImage(link.media),
        }));

      const post = toJournalPost(row, row.content ?? "", figures);

      // 相关/前后篇同样交给 RLS：每个角色看到各自可见集合内的顺序。
      const { data: publishedRows, error: listError } = await db
        .from("articles")
        .select(ARTICLE_LIST_SELECT)
        .order("published_at", { ascending: false });
      if (listError) throw listError;

      const published = (publishedRows ?? []) as unknown as ArticleListRow[];
      const index = published.findIndex((entry) => entry.id === row.id);
      const relatedPosts = published
        .filter(
          (entry) =>
            entry.id !== row.id && (entry.links?.[0]?.article_categories?.name ?? "") === post.category,
        )
        .slice(0, 3)
        .map((entry) => toJournalPost(entry, "", []));

      const { data: collectionLinks, error: linkError } = await db
        .from("collection_links")
        .select(`collections(${COLLECTION_SELECT})`)
        .eq("target_type", "article")
        .eq("target_id", row.id)
        .limit(1);
      if (linkError) throw linkError;
      const linked = ((collectionLinks ?? []) as unknown as Array<{
        collections: CollectionRow | null;
      }>)[0]?.collections;

      return {
        post,
        relatedPosts,
        relatedCollection: linked ? collectionFromRow(linked, [], [], []) : undefined,
        prev: index > 0 ? toJournalPost(published[index - 1], "", []) : undefined,
        next:
          index >= 0 && index < published.length - 1
            ? toJournalPost(published[index + 1], "", [])
            : undefined,
      };
    },
  );
}

/* ---------- GALLERY ---------- */

export async function loadGalleryIndex(): Promise<GalleryIndex> {
  if (!isSupabaseConfigured()) return demoGallery;
  return withDb<GalleryIndex>(
    () => ({ photos: [], categories: [], dateRange: "" }),
    async (db) => {
      const { data, error } = await db
        .from("media")
        .select("id, alt_text, file_name, width, height, variants, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;

      const photos: GalleryPhoto[] = ((data ?? []) as unknown as Array<MediaRow & { created_at: string }>).map(
        (row, index) => ({
          id: row.id,
          caption: row.alt_text || row.file_name,
          ratio: ratioFor(row.width, row.height),
          plate: `PLATE ${index + 1}`,
          category: "",
          date: formatDotDate(row.created_at),
          image: mediaImage(row),
        }),
      );

      return { photos, categories: [], dateRange: "" };
    },
  );
}

/* ---------- COLLECTION ---------- */

const COLLECTION_SELECT =
  "id, title, original_title, category, creator, genre, release_year, collected_at, description, personal_note, rating, cover:media!collections_cover_media_id_fkey(id, alt_text, file_name, width, height, variants)";

interface CollectionRow {
  id: string;
  title: string;
  original_title: string;
  category: CollectionCategory;
  creator: string;
  genre: string;
  release_year: number | null;
  collected_at: string;
  description: string;
  personal_note: string;
  rating: number | null;
  cover: MediaRow | null;
}

function collectionFromRow(
  row: CollectionRow,
  tags: string[],
  relatedArticles: CollectionItem["relatedArticles"],
  relatedNotes: CollectionItem["relatedNotes"],
): CollectionItem {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    originalTitle: row.original_title,
    creator: row.creator,
    genre: row.genre,
    releaseYear: row.release_year ?? 0,
    collectedAt: formatDotDate(row.collected_at),
    description: row.description,
    note: row.personal_note,
    rating: row.rating,
    tags,
    cover: row.cover ? mediaImage(row.cover, 960) : undefined,
    relatedArticles,
    relatedNotes,
  };
}

export async function loadCollectionIndex(): Promise<CollectionIndex> {
  if (!isSupabaseConfigured()) return demoCollection;
  return withDb<CollectionIndex>(
    () => ({ items: [] }),
    async (db) => {
      const [collectionsRes, tagLinksRes, linksRes] = await Promise.all([
        db.from("collections").select(COLLECTION_SELECT),
        db.from("content_tags").select("content_id, tag:tags(name)").eq("content_type", "collection"),
        db.from("collection_links").select("collection_id, target_type, target_id"),
      ]);
      if (collectionsRes.error || tagLinksRes.error || linksRes.error) {
        throw collectionsRes.error ?? tagLinksRes.error ?? linksRes.error;
      }

      const tagNames = new Map<string, string[]>();
      for (const link of (tagLinksRes.data ?? []) as unknown as Array<{
        content_id: string;
        tag: { name: string } | null;
      }>) {
        if (!link.tag?.name) continue;
        tagNames.set(link.content_id, [...(tagNames.get(link.content_id) ?? []), link.tag.name]);
      }

      const allLinks = (linksRes.data ?? []) as unknown as Array<{
        collection_id: string;
        target_type: string;
        target_id: string;
      }>;
      const articleIds = [
        ...new Set(allLinks.filter((link) => link.target_type === "article").map((link) => link.target_id)),
      ];
      const noteIds = [
        ...new Set(allLinks.filter((link) => link.target_type === "garden_note").map((link) => link.target_id)),
      ];

      const articleById = new Map<string, { slug: string; title: string }>();
      const noteById = new Map<string, string>();
      if (articleIds.length > 0) {
        const { data, error } = await db.from("articles").select("id, slug, title").in("id", articleIds);
        if (error) throw error;
        for (const row of (data ?? []) as unknown as Array<{ id: string; slug: string; title: string }>) {
          articleById.set(row.id, { slug: row.slug, title: row.title });
        }
      }
      if (noteIds.length > 0) {
        const { data, error } = await db.from("garden_notes").select("id, title").in("id", noteIds);
        if (error) throw error;
        for (const row of (data ?? []) as unknown as Array<{ id: string; title: string }>) {
          noteById.set(row.id, row.title);
        }
      }

      const items: CollectionItem[] = ((collectionsRes.data ?? []) as unknown as CollectionRow[]).map(
        (row) => {
          const links = allLinks.filter((link) => link.collection_id === row.id);
          return collectionFromRow(
            row,
            tagNames.get(row.id) ?? [],
            links.flatMap((link) => {
              if (link.target_type !== "article") return [];
              const article = articleById.get(link.target_id);
              return article ? [{ slug: article.slug, title: article.title }] : [];
            }),
            links.flatMap((link) => {
              if (link.target_type !== "garden_note") return [];
              const title = noteById.get(link.target_id);
              return title ? [{ id: link.target_id, title }] : [];
            }),
          );
        },
      );

      return { items };
    },
  );
}

/* ---------- GARDEN ---------- */

async function loadGardenData(db: Db): Promise<GardenIndex> {
  const [notesRes, topicsRes, linksRes, relatedRes] = await Promise.all([
    db
      .from("garden_notes")
      .select("id, title, content, status, created_at, updated_at, topic:garden_topics(name)")
      .order("updated_at", { ascending: false }),
    db.from("garden_topics").select("id, name, slug, description").order("name"),
    db.from("garden_note_links").select("note_a_id, note_b_id"),
    db
      .from("collection_links")
      .select("target_id, collections(id, title, category)")
      .eq("target_type", "garden_note"),
  ]);
  if (notesRes.error || topicsRes.error || linksRes.error || relatedRes.error) {
    throw notesRes.error ?? topicsRes.error ?? linksRes.error ?? relatedRes.error;
  }

  interface GardenRow {
    id: string;
    title: string;
    content: string | null;
    status: GardenNoteDetail["status"];
    created_at: string;
    updated_at: string;
    topic: { name: string } | null;
  }
  const gardenRows = (notesRes.data ?? []) as unknown as GardenRow[];
  const titleById = new Map(gardenRows.map((row) => [row.id, row.title]));

  const backlinkLists = new Map<string, Array<{ id: string; title: string }>>();
  for (const link of (linksRes.data ?? []) as unknown as Array<{ note_a_id: string; note_b_id: string }>) {
    for (const [self, other] of [
      [link.note_a_id, link.note_b_id],
      [link.note_b_id, link.note_a_id],
    ] as const) {
      backlinkLists.set(self, [
        ...(backlinkLists.get(self) ?? []),
        { id: other, title: titleById.get(other) ?? "" },
      ]);
    }
  }

  const relatedByNote = new Map<string, Array<{ type: "collection"; id: string; title: string; category: CollectionCategory }>>();
  for (const link of (relatedRes.data ?? []) as unknown as Array<{
    target_id: string;
    collections: { id: string; title: string; category: CollectionCategory } | null;
  }>) {
    if (!link.collections) continue;
    relatedByNote.set(link.target_id, [
      ...(relatedByNote.get(link.target_id) ?? []),
      {
        type: "collection",
        id: link.collections.id,
        title: link.collections.title,
        category: link.collections.category,
      },
    ]);
  }

  const notes: GardenNoteDetail[] = gardenRows.map((row) => ({
    id: row.id,
    title: row.title,
    topic: row.topic?.name ?? "",
    status: row.status,
    created: formatDotDate(row.created_at),
    updated: formatDotDate(row.updated_at),
    content: splitBlocks(row.content ?? ""),
    images: [],
    backlinks: backlinkLists.get(row.id) ?? [],
    related: relatedByNote.get(row.id) ?? [],
  }));

  const topics: GardenTopic[] = ((topicsRes.data ?? []) as unknown as Array<{
    slug: string;
    name: string;
    description: string;
  }>).map((topic) => {
    const owned = notes.filter((note) => note.topic === topic.name);
    return {
      slug: topic.slug,
      name: topic.name,
      description: topic.description,
      noteCount: owned.length,
      updated: owned[0]?.updated ?? "",
    };
  });

  return { notes, topics };
}

export function loadGardenIndex(): Promise<GardenIndex> {
  if (!isSupabaseConfigured()) return Promise.resolve(demoGarden);
  return withDb<GardenIndex>(
    () => ({ notes: [], topics: [] }),
    (db) => loadGardenData(db),
  );
}

export async function loadGardenNote(noteId: string): Promise<GardenNoteDetail | undefined> {
  if (!isSupabaseConfigured()) {
    return demoGarden.notes.find((note) => note.id === noteId);
  }
  const garden = await loadGardenIndex();
  return garden.notes.find((note) => note.id === noteId);
}

export async function loadGardenTopics(): Promise<GardenTopic[]> {
  if (!isSupabaseConfigured()) return demoGarden.topics;
  const garden = await loadGardenIndex();
  return garden.topics;
}
