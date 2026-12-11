import Link from "next/link";
import { TextLink } from "@/components/primitives/button";
import { Grid } from "@/components/primitives/grid";
import { Label } from "@/components/primitives/label";
import { Row, RowList } from "@/components/primitives/row-list";
import type { GardenNote } from "@/lib/content/types";

/**
 * GARDEN NOTES（6.1 / L8：3 / 9）。
 * 左侧主题说明，右侧笔记流：标题 + 主题 + 更新时间 + 反向链接数，行式 hairline。
 * 间距档 B（128px）。
 */
export function HomeGarden({ notes }: { notes: GardenNote[] }) {
  return (
    <section aria-labelledby="garden-title" className="page-container mt-32">
      <Grid>
        <div className="col-span-4 md:col-span-8 lg:col-span-3">
          <Label className="text-ink-muted">GARDEN</Label>
          <h2 id="garden-title" className="mt-3 text-h2 text-ink">
            花园笔记
          </h2>
          <p className="measure mt-4 text-small text-ink-muted">
            还没有长成文章的念头，先种在这里。
          </p>
          <TextLink href="/garden" className="mt-6">
            进入花园
          </TextLink>
        </div>
        <div className="col-span-4 md:col-span-8 lg:col-span-9">
          <RowList>
            {notes.map((note) => (
              <Row key={note.id}>
                <Link
                  href={`/garden/${note.id}`}
                  className="row-link flex flex-wrap items-baseline justify-between gap-4 px-4 py-6 md:px-0"
                >
                  <div>
                    <h3 className="row-title text-h3 text-ink">{note.title}</h3>
                    <p className="mt-2 text-small text-ink-muted">{note.topic}</p>
                  </div>
                  <div className="text-right text-small text-ink-muted">
                    <p className="tnum">{note.updated}</p>
                    <p className="mt-1">{note.backlinks} 条反向链接</p>
                  </div>
                </Link>
              </Row>
            ))}
          </RowList>
        </div>
      </Grid>
    </section>
  );
}
