import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export interface FilterItem {
  label: string;
  href: string;
  active?: boolean;
}

/** 文字标签行筛选（6.3 / 6.4 / 6.5）：inline、small、选中 ink + 下划线；禁止侧栏与胶囊。 */
export function FilterLinks({ items, label }: { items: FilterItem[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap items-center gap-6">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center text-small transition-colors",
                item.active
                  ? "text-ink underline decoration-1 underline-offset-4"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
