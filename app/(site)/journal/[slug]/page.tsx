import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JournalArticle } from "@/components/sections/journal-article";
import { demoCollection, demoGarden, demoJournal } from "@/fixtures";

interface JournalPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: JournalPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = demoJournal.posts.find((item) => item.slug === slug);
  return { title: post ? post.title : "日志" };
}

/**
 * JOURNAL 详情（6.3）。
 * 取数：demoJournal 正文 + 同分类相关日志；demoCollection / demoGarden 提供关联收藏与笔记。
 * 未知 slug 返回 404；构图与间距见 components/sections/journal-article.tsx。
 */
export default async function JournalPostPage({ params }: JournalPostPageProps) {
  const { slug } = await params;

  const index = demoJournal.posts.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();

  const post = demoJournal.posts[index];
  const relatedPosts = demoJournal.posts
    .filter((item) => item.slug !== post.slug && item.category === post.category)
    .slice(0, 3);
  const relatedCollection = post.relatedCollectionId
    ? demoCollection.items.find((item) => item.id === post.relatedCollectionId)
    : undefined;
  const relatedNote = post.relatedGardenId
    ? demoGarden.notes.find((item) => item.id === post.relatedGardenId)
    : undefined;

  return (
    <JournalArticle
      post={post}
      relatedPosts={relatedPosts}
      relatedCollection={relatedCollection}
      relatedNote={relatedNote}
      prev={index > 0 ? demoJournal.posts[index - 1] : undefined}
      next={index < demoJournal.posts.length - 1 ? demoJournal.posts[index + 1] : undefined}
    />
  );
}
