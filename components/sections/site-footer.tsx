import Link from "next/link";
import { Grid } from "@/components/primitives/grid";
import { Label } from "@/components/primitives/label";
import { TextLink } from "@/components/primitives/button";

const FOOTER_NAV = [
  { label: "HOME", href: "/" },
  { label: "ABOUT", href: "/about" },
  { label: "JOURNAL", href: "/journal" },
  { label: "GALLERY", href: "/gallery" },
  { label: "COLLECTION", href: "/collection" },
  { label: "GARDEN", href: "/garden" },
] as const;

/** 页脚：4 栏（≥lg）/ 2 栏（md）/ 单列（<md），见 14.2；站名与版权由数据层传入。 */
export function SiteFooter({ siteName }: { siteName: string }) {
  return (
    <footer className="mt-24 border-t border-rule">
      <div className="page-container py-16">
        <Grid>
          <div className="col-span-4 md:col-span-8 lg:col-span-4">
            <p className="font-display text-body font-medium text-ink">{siteName}</p>
            <p className="measure mt-4 text-small text-ink-muted">
              一本持续更新的私人刊物。记录生活、影像、阅读与还没想清楚的事。
            </p>
          </div>

          <div className="col-span-2 md:col-span-4 lg:col-span-2">
            <Label className="text-ink-muted">SECTIONS</Label>
            <ul className="mt-4 space-y-2">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-small text-ink transition-colors hover:text-accent-text"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-4 lg:col-span-3">
            <Label className="text-ink-muted">COLOPHON</Label>
            <p className="mt-4 text-small text-ink-muted">
              字体：Source Serif 4 / Inter / 思源宋体 / 思源黑体。
            </p>
            <p className="mt-2 text-small text-ink-muted">影像陆续归档中。</p>
            <p className="mt-2 text-small text-ink-muted">
              演示影像：Wikimedia Commons（CC BY / CC BY-SA，已调色）。
            </p>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-3">
            <Label className="text-ink-muted">ACCESS</Label>
            <p className="mt-4 text-small text-ink-muted">私人档案 · 仅限受邀读者</p>
            <TextLink href="/register" className="mt-2">
              申请阅读
            </TextLink>
          </div>
        </Grid>

        <div className="mt-16 flex flex-wrap items-baseline justify-between gap-4 border-t border-rule pt-6">
          <p className="text-small text-ink-muted">© 2026 {siteName}</p>
          <p className="text-small text-ink-muted tnum">自 2026</p>
        </div>
      </div>
    </footer>
  );
}
