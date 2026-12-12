import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type {
  AboutContent,
  CollectionIndex,
  ContentImage,
  GalleryIndex,
  GardenIndex,
  HomeContent,
  JournalIndex,
} from "@/lib/content/types";

const read = (name: string) =>
  JSON.parse(readFileSync(path.join(process.cwd(), "fixtures", name), "utf8"));

const home = read("demo-home.json") as HomeContent;
const about = read("demo-about.json") as AboutContent;
const journal = read("demo-journal.json") as JournalIndex;
const gallery = read("demo-gallery.json") as GalleryIndex;
const collection = read("demo-collection.json") as CollectionIndex;
const garden = read("demo-garden.json") as GardenIndex;
const allJson = [
  "demo-home.json",
  "demo-about.json",
  "demo-journal.json",
  "demo-gallery.json",
  "demo-collection.json",
  "demo-garden.json",
].map(read);

const charCount = (value: string) => [...value].length;

function assertImage(image: ContentImage, label: string) {
  if (image.caption) {
    expect(charCount(image.caption), label).toBeLessThanOrEqual(60);
    expect(image.caption, label).toContain(" · ");
  }
  expect(image.alt.length, label).toBeGreaterThan(0);
  expect(charCount(image.alt), label).toBeLessThanOrEqual(60);
  expect(image.width, label).toBeGreaterThan(0);
  expect(image.height, label).toBeGreaterThan(0);
  const file = path.join(process.cwd(), "public", image.src.replace(/^\//, ""));
  expect(existsSync(file), `${label}: ${file}`).toBe(true);
}

describe("fixture copy discipline", () => {
  it("首屏介绍 ≤ 40 字", () => {
    expect(charCount(home.site.intro)).toBeLessThanOrEqual(40);
  });

  it("图注 ≤ 60 字，三张 moment 比例互不相同", () => {
    expect(home.moments).toHaveLength(3);
    for (const moment of home.moments) {
      expect(charCount(moment.caption)).toBeLessThanOrEqual(60);
      expect(moment.caption).toContain(" · ");
    }
    expect(new Set(home.moments.map((moment) => moment.ratio)).size).toBe(3);
  });

  it("日志摘要 ≤ 80 字，日期为绝对格式", () => {
    for (const entry of home.journal) {
      expect(charCount(entry.excerpt)).toBeLessThanOrEqual(80);
      expect(entry.date).toMatch(/^\d{4}\.\d{2}\.\d{2}$/);
    }
    for (const post of journal.posts) {
      expect(charCount(post.excerpt)).toBeLessThanOrEqual(80);
    }
  });

  it("收藏评分在 1–5，分类为四个枚举之一", () => {
    for (const item of collection.items) {
      if (item.rating !== null) {
        expect(item.rating).toBeGreaterThanOrEqual(1);
        expect(item.rating).toBeLessThanOrEqual(5);
      }
      expect(["MOVIES", "MUSIC", "BOOKS", "ART"]).toContain(item.category);
    }
  });

  it("无机器痕迹与空洞占位文案", () => {
    const raw = JSON.stringify(allJson);
    expect(raw).not.toMatch(/Lorem ipsum|示例文章|这里是简介|了解更多|Learn more/);
    expect(raw).not.toMatch(/的的|了了/);
  });

  it("中文文案不使用半角逗号", () => {
    const chineseFields = [
      home.site.intro,
      home.site.aboutTeaser,
      ...home.moments.map((moment) => moment.caption),
      ...home.journal.flatMap((entry) => [entry.title, entry.excerpt]),
      ...(home.collection ? [home.collection.note] : []),
      ...home.garden.map((note) => note.title),
      about.intro,
      about.attitude,
      about.motivation,
      ...about.interests.flatMap((interest) => [interest.title, interest.body, interest.caption]),
      ...journal.posts.flatMap((post) => [post.title, post.excerpt, ...post.content]),
      ...gallery.photos.map((photo) => photo.caption),
      ...collection.items.flatMap((item) => [item.title, item.note]),
      ...garden.notes.flatMap((note) => [note.title, ...note.content]),
    ];
    for (const field of chineseFields) {
      expect(field).not.toContain(",");
    }
  });
});

describe("fixture images", () => {
  it("所有图片有 alt、尺寸，且文件存在", () => {
    if (home.heroImage) assertImage(home.heroImage, "home hero");
    for (const moment of home.moments) {
      if (moment.image) assertImage(moment.image, `moment ${moment.id}`);
    }
    for (const entry of home.journal) {
      if (entry.image) assertImage(entry.image, `journal ${entry.id}`);
    }
    if (home.collection?.cover) assertImage(home.collection.cover, "home collection cover");
    for (const interest of about.interests) {
      if (interest.image) assertImage(interest.image, `about ${interest.title}`);
    }
    for (const post of journal.posts) {
      for (const figure of post.figures) {
        if (figure.image) assertImage(figure.image, `${post.slug} figure`);
        expect(figure.placement, `${post.slug}: journal bleed is not an EX-2 case`).not.toBe("bleed");
      }
    }
    for (const photo of gallery.photos) {
      if (photo.image) assertImage(photo.image, `gallery ${photo.id}`);
    }
    for (const item of collection.items) {
      if (item.cover) assertImage(item.cover, `collection ${item.id}`);
    }
    for (const note of garden.notes) {
      expect(note.images?.length ?? 0).toBeLessThanOrEqual(2);
      for (const image of note.images ?? []) assertImage(image, `garden ${note.id}`);
    }
  });

  it("画廊同一屏比例不过度重复，图注 ≤ 60 字", () => {
    const counts = new Map<string, number>();
    for (const photo of gallery.photos) {
      counts.set(photo.ratio, (counts.get(photo.ratio) ?? 0) + 1);
      expect(charCount(photo.caption)).toBeLessThanOrEqual(60);
      expect(photo.caption).toContain(" · ");
    }
    for (const [ratio, count] of counts) {
      expect(count, `ratio ${ratio}`).toBeLessThanOrEqual(2);
    }
  });

  it("所有 CSS src 以 /demo/photos/ 开头", () => {
    const raw = JSON.stringify(allJson);
    const sources = [...raw.matchAll(/"src":\s*"([^"]+)"/g)].map((match) => match[1]);
    expect(sources.length).toBeGreaterThan(0);
    for (const source of sources) {
      expect(source.startsWith("/demo/photos/")).toBe(true);
    }
  });
});
