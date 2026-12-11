import { Grid } from "@/components/primitives/grid";
import type { AboutContent } from "@/lib/content/types";
import { SectionIntro } from "./section-intro";

interface AboutContactProps {
  contact?: AboutContent["contact"];
}

/**
 * 联系方式（6.2）：仅在 contact.value 有值时渲染，空值整块不出现（无「暂无」）。
 * 构图沿用 L8 的 3 / 9 横条；间距档：A（96px）。
 */
export function AboutContact({ contact }: AboutContactProps) {
  if (!contact?.value) return null;

  return (
    <section aria-labelledby="contact-title" className="page-container mt-24">
      <Grid>
        <div className="col-span-4 md:col-span-8 lg:col-span-3">
          <SectionIntro label="CONTACT" title="联系" titleId="contact-title" />
        </div>
        <div className="col-span-4 md:col-span-8 lg:col-span-9">
          <p className="text-small text-ink-muted">{contact.label}</p>
          {contact.href ? (
            <a
              href={contact.href}
              className="mt-2 inline-flex min-h-11 items-center text-body-lg text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
            >
              {contact.value}
            </a>
          ) : (
            <p className="mt-2 text-body-lg text-ink">{contact.value}</p>
          )}
        </div>
      </Grid>
    </section>
  );
}
