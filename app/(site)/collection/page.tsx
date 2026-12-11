import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "收藏",
};

/**
 * COLLECTION 索引固定重定向到 MOVIES 分类（05 章 / 6.5）。
 * 收藏不设汇总列表页，四个分类页即入口。
 */
export default function CollectionIndexPage() {
  redirect("/collection/movies");
}
