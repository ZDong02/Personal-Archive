import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JournalArticle } from "@/components/sections/journal-article";
import { loadJournalPost } from "@/lib/content/data";

interface JournalPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: JournalPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = await loadJournalPost(slug);
  return { title: detail ? detail.post.title : "日志" };
}

/**
 * JOURNAL 详情（6.3）：Supabase 数据层（fixtures 仅未配置时降级）。
 * 草稿对 MEMBER 被 RLS 过滤为 404；OWNER 可直读。未知 slug 返回 404。
 */
export default async function JournalPostPage({ params }: JournalPostPageProps) {
  const { slug } = await params;

  const detail = await loadJournalPost(slug);
  if (!detail) notFound();

  return (
    <JournalArticle
      post={detail.post}
      relatedPosts={detail.relatedPosts}
      relatedCollection={detail.relatedCollection}
      relatedNote={detail.relatedNote}
      prev={detail.prev}
      next={detail.next}
    />
  );
}
