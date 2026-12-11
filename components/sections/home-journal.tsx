import { RowList } from "@/components/primitives/row-list";
import type { JournalEntry } from "@/lib/content/types";
import { JournalRow } from "./journal-row";
import { SectionIntro } from "./section-intro";

/**
 * RECENT JOURNAL（6.1 / L6，4 行）。
 * 行式列表由 JournalRow 统一实现；间距档 B（128px）。
 */
export function HomeJournal({ entries }: { entries: JournalEntry[] }) {
  return (
    <section aria-labelledby="journal-title" className="page-container mt-32">
      <SectionIntro
        label="JOURNAL"
        title="最近的日志"
        titleId="journal-title"
        href="/journal"
        linkLabel="全部日志"
      />
      <RowList className="mt-12">
        {entries.map((entry) => (
          <JournalRow key={entry.id} entry={entry} />
        ))}
      </RowList>
    </section>
  );
}
