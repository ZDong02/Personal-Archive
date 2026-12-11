import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/primitives/empty-state";
import { Label } from "@/components/primitives/label";
import { Row, RowList } from "@/components/primitives/row-list";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Garden Manager",
};

interface NoteRow {
  id: string;
  title: string;
  status: string;
  updated_at: string;
}

interface TopicRow {
  id: string;
  name: string;
}

async function loadGarden() {
  if (!isSupabaseConfigured()) return { notes: [] as NoteRow[], topics: [] as TopicRow[] };
  try {
    const supabase = await createServerSupabase();
    const [{ data: notes }, { data: topics }] = await Promise.all([
      supabase
        .from("garden_notes")
        .select("id, title, status, updated_at")
        .order("updated_at", { ascending: false }),
      supabase.from("garden_topics").select("id, name").order("name", { ascending: true }),
    ]);
    return { notes: (notes ?? []) as NoteRow[], topics: (topics ?? []) as TopicRow[] };
  } catch {
    return { notes: [] as NoteRow[], topics: [] as TopicRow[] };
  }
}

/** GARDEN MANAGER（9.8）：左侧主题树、右侧笔记列表；本版本只读。 */
export default async function AdminGardenPage() {
  const { notes, topics } = await loadGarden();

  return (
    <div className="page-container pb-24 pt-12">
      <Label className="text-ink-muted">GARDEN MANAGER</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">花园管理</h1>

      <div className="mt-12 grid-editorial items-start">
        <aside aria-labelledby="admin-topics-title" className="col-span-4 md:col-span-8 lg:col-span-4">
          <Label as="h2" id="admin-topics-title" zh className="text-ink-muted">
            主题
          </Label>
          {topics.length > 0 ? (
            <ul className="mt-4 border-t border-rule">
              {topics.map((topic) => (
                <li key={topic.id} className="border-b border-rule py-3 text-small text-ink">
                  {topic.name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 border-t border-rule py-4 text-small text-ink-muted">还没有主题</p>
          )}
        </aside>

        <section aria-labelledby="admin-notes-title" className="col-span-4 mt-12 md:col-span-8 lg:col-span-8 lg:mt-0">
          <Label as="h2" id="admin-notes-title" zh className="text-ink-muted">
            笔记
          </Label>
          {notes.length > 0 ? (
            <RowList className="mt-4">
              {notes.map((note) => (
                <Row key={note.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-4 py-4 text-small">
                    <Link href={`/garden/${note.id}`} className="text-ink underline decoration-1 underline-offset-4">
                      {note.title}
                    </Link>
                    <span className="text-ink-muted">
                      {note.status} · {note.updated_at.slice(0, 10)}
                    </span>
                  </div>
                </Row>
              ))}
            </RowList>
          ) : (
            <div className="mt-4 border-t border-rule pt-4">
              <EmptyState title="还没有笔记" description="笔记会显示在这里" />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
