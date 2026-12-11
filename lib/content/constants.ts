import type { CollectionCategory } from "./types";

export const COLLECTION_CATEGORIES = [
  { key: "MOVIES", slug: "movies", label: "MOVIES" },
  { key: "MUSIC", slug: "music", label: "MUSIC" },
  { key: "BOOKS", slug: "books", label: "BOOKS" },
  { key: "ART", slug: "art", label: "ART & MORE" },
] as const satisfies ReadonlyArray<{
  key: CollectionCategory;
  slug: string;
  label: string;
}>;

export function categoryFromSlug(slug: string): CollectionCategory | null {
  return COLLECTION_CATEGORIES.find((category) => category.slug === slug)?.key ?? null;
}

export function categoryInfo(key: CollectionCategory) {
  return COLLECTION_CATEGORIES.find((category) => category.key === key)!;
}
