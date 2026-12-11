import Link from "next/link";
import { Fragment } from "react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

/** 详情页面包屑：`JOURNAL / 2026 / 标题`，small + ink-muted，不用箭头图标（05 章）。 */
export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="面包屑">
      <ol className="flex flex-wrap items-center gap-2 text-small text-ink-muted">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <Fragment key={`${item.label}-${index}`}>
              {index > 0 ? <li aria-hidden="true">/</li> : null}
              <li aria-current={isLast ? "page" : undefined}>
                {item.href ? (
                  <Link href={item.href} className="transition-colors hover:text-ink">
                    {item.label}
                  </Link>
                ) : (
                  item.label
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
