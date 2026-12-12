import type { ReactNode } from "react";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { loadSiteSettings } from "@/lib/content/data";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { siteName } = await loadSiteSettings();

  return (
    <>
      <SiteHeader siteName={siteName} />
      <main id="main">{children}</main>
      <SiteFooter siteName={siteName} />
    </>
  );
}
